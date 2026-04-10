// Haversine formula to calculate distance between two points
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the Earth in km
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return parseFloat(distance.toFixed(2));
}

function toRad(value) {
    return value * Math.PI / 180;
}

// Check if a point is within a service zone
function isWithinServiceZone(reportLat, reportLng, zoneLat, zoneLng, radiusKm) {
    const distance = calculateDistance(reportLat, reportLng, zoneLat, zoneLng);
    return distance <= radiusKm;
}

// Get nearby NGOs sorted by distance
async function getNearbyNGOs(NGOModel, reportLat, reportLng, maxDistance = 50) {
    try {
        const ngos = await NGOModel.find({
            isActive: true,
            verified: true
        }).select('_id name email phone location averageRating status');

        const nearbyNGOs = [];

        for (let ngo of ngos) {
            // Check if NGO has location data
            if (!ngo.location || !ngo.location.lat || !ngo.location.lng) continue;

            // Check if within any service zone
            let withinZone = false;
            if (ngo.serviceZones && ngo.serviceZones.length > 0) {
                for (let zone of ngo.serviceZones) {
                    if (isWithinServiceZone(reportLat, reportLng, zone.centerLat, zone.centerLng, zone.radiusKm)) {
                        withinZone = true;
                        break;
                    }
                }
            }

            // Calculate distance from NGO location
            const distance = calculateDistance(reportLat, reportLng, ngo.location.lat, ngo.location.lng);

            // Only include if within service zone OR within max distance
            if ((withinZone || distance <= maxDistance) && ngo.status !== 'on_rescue') {
                nearbyNGOs.push({
                    ngoId: ngo._id,
                    name: ngo.name,
                    phone: ngo.phone,
                    distance: distance,
                    rating: ngo.averageRating || 0,
                    status: ngo.status
                });
            }
        }

        // Sort by: availability first, then distance, then rating
        nearbyNGOs.sort((a, b) => {
            // Online NGOs first
            if ((a.status === 'online') !== (b.status === 'online')) {
                return a.status === 'online' ? -1 : 1;
            }
            // Then by distance
            if (a.distance !== b.distance) {
                return a.distance - b.distance;
            }
            // Then by rating
            return b.rating - a.rating;
        });

        return nearbyNGOs;
    } catch (error) {
        console.error('Error getting nearby NGOs:', error);
        return [];
    }
}

module.exports = {
    calculateDistance,
    isWithinServiceZone,
    getNearbyNGOs,
    toRad
};

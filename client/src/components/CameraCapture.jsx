import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

export default function CameraCapture({ onPhotoCapture, onVideoCapture, onClose }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const mediaStreamRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);

    const [isRecording, setIsRecording] = useState(false);
    const [hasCamera, setHasCamera] = useState(false);
    const [facing, setFacing] = useState('user'); // 'user' or 'environment'
    const [recordingTime, setRecordingTime] = useState(0);
    const recordingIntervalRef = useRef(null);

    useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, []);

    useEffect(() => {
        if (facing !== 'user') {
            stopCamera();
            startCamera(facing);
        }
    }, [facing]);

    const startCamera = async (facingMode = 'user') => {
        try {
            const constraints = {
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            mediaStreamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play();
            }

            setHasCamera(true);
            setFacing(facingMode);
        } catch (err) {
            console.error('Camera error:', err);
            toast.error('Cannot access camera: ' + err.message);
            setHasCamera(false);
        }
    };

    const stopCamera = () => {
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setHasCamera(false);
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;

        const context = canvasRef.current.getContext('2d');
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);

        canvasRef.current.toBlob(blob => {
            const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
            onPhotoCapture(file);
            toast.success('Photo captured!');
        }, 'image/jpeg', 0.9);
    };

    const startRecording = () => {
        if (!mediaStreamRef.current) return;

        chunksRef.current = [];
        const options = {
            mimeType: 'video/webm;codecs=vp9',
            audioBitsPerSecond: 0 // No audio
        };

        // Fallback for browsers that don't support vp9
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
            options.mimeType = 'video/webm';
        }

        mediaRecorderRef.current = new MediaRecorder(mediaStreamRef.current, options);

        mediaRecorderRef.current.ondataavailable = event => {
            if (event.data.size > 0) {
                chunksRef.current.push(event.data);
            }
        };

        mediaRecorderRef.current.onstop = () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            const file = new File([blob], `video-${Date.now()}.webm`, { type: 'video/webm' });
            onVideoCapture(file);
            toast.success('Video recorded!');
            setRecordingTime(0);
        };

        mediaRecorderRef.current.start();
        setIsRecording(true);

        // Track recording time
        recordingIntervalRef.current = setInterval(() => {
            setRecordingTime(prev => {
                if (prev >= 60) { // 60 second limit
                    stopRecording();
                    return 0;
                }
                return prev + 1;
            });
        }, 1000);
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            if (recordingIntervalRef.current) {
                clearInterval(recordingIntervalRef.current);
            }
        }
    };

    const toggleFacing = () => {
        setFacing(facing === 'user' ? 'environment' : 'user');
    };

    if (!hasCamera) {
        return (
            <div className="camera-fallback">
                <p>Camera not available. Please check permissions.</p>
                <button onClick={() => startCamera()} className="btn-secondary">
                    Try Again
                </button>
                <button onClick={onClose} className="btn-tertiary">
                    Close
                </button>
            </div>
        );
    }

    return (
        <div className="camera-capture">
            <div className="camera-container">
                <video
                    ref={videoRef}
                    className="camera-feed"
                    autoPlay
                    playsInline
                    muted
                />
                <canvas ref={canvasRef} style={{ display: 'none' }} />
            </div>

            <div className="camera-controls">
                <div className="control-row">
                    <button
                        onClick={capturePhoto}
                        className="btn-capture"
                        title="Capture Photo"
                    >
                        📷 Capture Photo
                    </button>

                    {!isRecording ? (
                        <button
                            onClick={startRecording}
                            className="btn-record"
                            title="Start Recording"
                        >
                            ⭕ Start Video ({recordingTime}s)
                        </button>
                    ) : (
                        <button
                            onClick={stopRecording}
                            className="btn-record btn-recording"
                            title="Stop Recording"
                        >
                            ⏹️ Stop Video ({recordingTime}s)
                        </button>
                    )}

                    <button
                        onClick={toggleFacing}
                        className="btn-secondary"
                        title="Switch Camera"
                    >
                        🔄
                    </button>
                </div>

                <button onClick={onClose} className="btn-close">
                    Close
                </button>
            </div>

            <style jsx>{`
                .camera-capture {
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    padding: 1rem;
                    background: #000;
                    border-radius: 12px;
                }

                .camera-container {
                    position: relative;
                    width: 100%;
                    aspect-ratio: 9 / 16;
                    background: #000;
                    border-radius: 8px;
                    overflow: hidden;
                }

                .camera-feed {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .camera-controls {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .control-row {
                    display: flex;
                    gap: 0.75rem;
                    justify-content: center;
                    flex-wrap: wrap;
                }

                button {
                    padding: 0.75rem 1.25rem;
                    border: none;
                    border-radius: 8px;
                    font-size: 0.95rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s ease;
                }

                .btn-capture {
                    background: #0d9488;
                    color: white;
                    flex: 1;
                    min-width: 120px;
                }

                .btn-capture:hover {
                    background: #0a8070;
                    transform: scale(1.02);
                }

                .btn-record {
                    background: #dc2626;
                    color: white;
                    flex: 1;
                    min-width: 120px;
                }

                .btn-record:hover {
                    background: #b91c1c;
                    transform: scale(1.02);
                }

                .btn-recording {
                    animation: pulse 0.5s infinite alternate;
                }

                @keyframes pulse {
                    from {
                        opacity: 1;
                        background: #dc2626;
                    }
                    to {
                        opacity: 0.7;
                        background: #991b1b;
                    }
                }

                .btn-secondary {
                    background: #64748b;
                    color: white;
                    padding: 0.75rem;
                    min-width: 50px;
                }

                .btn-secondary:hover {
                    background: #475569;
                }

                .btn-close {
                    background: #6b7280;
                    color: white;
                    width: 100%;
                }

                .btn-close:hover {
                    background: #4b5563;
                }

                .camera-fallback {
                    padding: 2rem;
                    text-align: center;
                    background: #fee2e2;
                    border-radius: 12px;
                    color: #7f1d1d;
                }

                .camera-fallback button {
                    margin-top: 1rem;
                    margin-right: 0.5rem;
                }
            `}</style>
        </div>
    );
}

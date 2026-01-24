import {
  MessageSquare,
  Mic,
  MicOff,
  Phone,
  Settings,
  Users2,
  Video,
  VideoOff,
} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../hooks/client/useAuth';
import '../../../styles/pages/vc.css';

const VideoCallPage = () => {
  const { appointmentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [participantCount, setParticipantCount] = useState(2);
  const [callTime, setCallTime] = useState(0);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  // Mock data for development purposes
  useEffect(() => {
    const mockAppointment = {
      id: appointmentId,
      lawyerName: 'Adv. Sarah Johnson',
      lawyerProfileImg: '/src/assets/images/lawyer-profile.jpg',
      appointmentTime: new Date().toISOString(),
      duration: 60, // minutes
      status: 'active',
      caseTitle: 'Property Dispute Resolution',
    };

    setTimeout(() => {
      setAppointment(mockAppointment);
      setLoading(false);
      initializeMedia();
    }, 1500);

    // Setup timer for call duration
    const timerInterval = setInterval(() => {
      setCallTime((prevTime) => prevTime + 1);
    }, 1000);

    return () => {
      clearInterval(timerInterval);
      // Clean up media streams
      if (localVideoRef.current && localVideoRef.current.srcObject) {
        localVideoRef.current.srcObject
          .getTracks()
          .forEach((track) => track.stop());
      }
    };
  }, []);

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError(
        'Could not access camera and microphone. Please check permissions.'
      );
      console.error('Media device error:', err);
    }
  };

  const toggleMute = () => {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const audioTracks = localVideoRef.current.srcObject.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleVideo = () => {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const videoTracks = localVideoRef.current.srcObject.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = !track.enabled;
      });
      setIsVideoOff(!isVideoOff);
    }
  };

  const endCall = () => {
    // Stop all tracks
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      localVideoRef.current.srcObject
        .getTracks()
        .forEach((track) => track.stop());
    }

    // Navigate to post-call page
    navigate(`/appointments/${appointmentId}/summary`);
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="video-call-loading">
        <div className="spinner-large"></div>
        <h2>Connecting to your appointment...</h2>
        <p>Please allow camera and microphone access when prompted</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="video-call-error">
        <h2>Connection Error</h2>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="video-call-container">
      <div className="video-call-header">
        <div className="call-info">
          <h2>{appointment.caseTitle}</h2>
          <div className="call-meta">
            <span className="call-timer">{formatTime(callTime)}</span>
            <span className="call-participants">
              <Users2 size={16} />
              {participantCount}
            </span>
          </div>
        </div>
        <div className="call-controls-top">
          <button
            className="btn-icon"
            onClick={() => navigate('/communication')}
          >
            <MessageSquare size={20} />
            <span>Chat</span>
          </button>
          <button className="btn-icon">
            <Settings size={20} />
            <span>Settings</span>
          </button>
        </div>
      </div>

      <div className="video-grid">
        <div className="video-container remote-video">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            poster="/src/assets/images/lawyer-video-placeholder.jpg"
            className="remote-video-element"
          ></video>
          <div className="participant-info">
            <span className="participant-name">{appointment.lawyerName}</span>
          </div>
        </div>

        <div className="video-container local-video">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="local-video-element"
          ></video>
          <div className="participant-info">
            <span className="participant-name">You</span>
          </div>
        </div>
      </div>

      <div className="video-call-controls">
        <button
          className={`control-btn ${isMuted ? 'control-btn-off' : ''}`}
          onClick={toggleMute}
        >
          {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
          <span>{isMuted ? 'Unmute' : 'Mute'}</span>
        </button>

        <button
          className={`control-btn ${isVideoOff ? 'control-btn-off' : ''}`}
          onClick={toggleVideo}
        >
          {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
          <span>{isVideoOff ? 'Start Video' : 'Stop Video'}</span>
        </button>

        <button className="control-btn control-btn-end" onClick={endCall}>
          <Phone size={24} />
          <span>End</span>
        </button>
      </div>
    </div>
  );
};

export default VideoCallPage;

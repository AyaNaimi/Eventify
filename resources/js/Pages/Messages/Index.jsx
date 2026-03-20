import React, { useState, useRef, useEffect, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm, router } from '@inertiajs/react';
import GlassCard from '@/Components/GlassCard';
import EmojiPicker from 'emoji-picker-react';
import Peer from 'peerjs';
import {
    MessageSquare, Send, User, Calendar, Clock, Inbox, Zap,
    Search, ArrowLeft, Image as ImageIcon, X, Paperclip,
    Plus, MoreVertical, CheckCheck, Smile, Phone, Video,
    PhoneOff, Mic, MicOff, VideoOff, Maximize2
} from 'lucide-react';

export default function Index({ auth, messages }) {
    const [selectedThreadUser, setSelectedThreadUser] = useState(null);
    const [showList, setShowList] = useState(true);
    const [imagePreview, setImagePreview] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [showNewMessageModal, setShowNewMessageModal] = useState(false);
    const [allUsers, setAllUsers] = useState([]);
    const [userSearchTerm, setUserSearchTerm] = useState('');
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    
    // Real Calling System States
    const [activeCall, setActiveCall] = useState(null); // null, 'audio', 'video'
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOff, setIsVideoOff] = useState(false);
    const [callDuration, setCallDuration] = useState(0);
    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const [isIncomingCall, setIsIncomingCall] = useState(false);
    const [callingUser, setCallingUser] = useState(null);

    const peerRef = useRef(null);
    const currentCallRef = useRef(null);
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const fileInputRef = useRef(null);
    const scrollRef = useRef(null);
    const emojiPickerRef = useRef(null);

    const { data, setData, post, processing, reset, errors } = useForm({
        content: '',
        receiver_id: null,
        event_id: null,
        image: null
    });

    // Group messages by thread (User ID)
    const threads = useMemo(() => {
        return messages.reduce((acc, msg) => {
            const otherUser = msg.sender_id === auth.user.id ? msg.receiver : msg.sender;
            if (!otherUser) return acc;

            if (!acc[otherUser.id]) {
                acc[otherUser.id] = {
                    user: otherUser,
                    lastMessage: msg,
                    allMessages: []
                };
            }
            acc[otherUser.id].allMessages.push(msg);
            return acc;
        }, {});
    }, [messages, auth.user.id]);

    const sortedThreads = useMemo(() => {
        return Object.values(threads)
            .filter(t => t.user.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .sort((a, b) => new Date(b.lastMessage.created_at) - new Date(a.lastMessage.created_at));
    }, [threads, searchTerm]);

    const currentThread = selectedThreadUser ? threads[selectedThreadUser.id] : null;

    // Initialize PeerJS
    useEffect(() => {
        const peerId = `eventify_user_${auth.user.id}`;
        const peer = new Peer(peerId, {
            debug: 2
        });

        peer.on('open', (id) => {
            console.log('My peer ID is: ' + id);
        });

        peer.on('call', (call) => {
            // Check who's calling (ID format: eventify_user_ID)
            const callerIdStr = call.peer.replace('eventify_user_', '');
            const callerId = parseInt(callerIdStr);
            
            // Find user in threads or allUsers to show their name
            const caller = allUsers.find(u => u.id === callerId) || 
                           Object.values(threads).find(t => t.user.id === callerId)?.user;

            setCallingUser(caller || { name: 'Unknown User', id: callerId });
            setIsIncomingCall(true);
            currentCallRef.current = call;
        });

        peerRef.current = peer;

        return () => {
            if (peerRef.current) peerRef.current.destroy();
            if (localStream) localStream.getTracks().forEach(track => track.stop());
        };
    }, [allUsers]);

    // Attachment of streams to video elements
    useEffect(() => {
        if (localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream;
        }
    }, [localStream, activeCall]);

    useEffect(() => {
        if (remoteVideoRef.current && remoteStream) {
            remoteVideoRef.current.srcObject = remoteStream;
        }
    }, [remoteStream, activeCall]);

    const handleAnswerCall = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: currentCallRef.current.metadata?.type === 'video', 
                audio: true 
            });
            
            setLocalStream(stream);
            setActiveCall(currentCallRef.current.metadata?.type || 'audio');
            setIsIncomingCall(false);
            
            currentCallRef.current.answer(stream);
            currentCallRef.current.on('stream', (userRemoteStream) => {
                setRemoteStream(userRemoteStream);
            });

            currentCallRef.current.on('close', endCall);
        } catch (err) {
            console.error('Failed to get local stream', err);
            setIsIncomingCall(false);
        }
    };

    const handleRejectCall = () => {
        if (currentCallRef.current) {
            currentCallRef.current.close();
        }
        setIsIncomingCall(false);
        setCallingUser(null);
    };

    const startCall = async (type) => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: type === 'video', 
                audio: true 
            });
            
            setLocalStream(stream);
            setActiveCall(type);
            
            const remotePeerId = `eventify_user_${selectedThreadUser.id}`;
            const call = peerRef.current.call(remotePeerId, stream, {
                metadata: { type, callerName: auth.user.name }
            });

            currentCallRef.current = call;

            call.on('stream', (userRemoteStream) => {
                setRemoteStream(userRemoteStream);
            });

            call.on('close', endCall);
            call.on('error', (err) => {
                console.error('Call error:', err);
                endCall();
            });
        } catch (err) {
            console.error('Failed to get local stream', err);
            alert("Could not access camera/microphone");
        }
    };

    const endCall = () => {
        if (currentCallRef.current) {
            currentCallRef.current.close();
        }
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
        }
        setLocalStream(null);
        setRemoteStream(null);
        setActiveCall(null);
        setCallingUser(null);
        setIsIncomingCall(false);
    };

    // Toggle Mute
    useEffect(() => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = !isMuted;
            });
        }
    }, [isMuted, localStream]);

    // Toggle Video
    useEffect(() => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = !isVideoOff;
            });
        }
    }, [isVideoOff, localStream]);

    // Close emoji picker when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
                setShowEmojiPicker(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Call timer
    useEffect(() => {
        let interval;
        if (activeCall) {
            interval = setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
        } else {
            setCallDuration(0);
        }
        return () => clearInterval(interval);
    }, [activeCall]);

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const onEmojiClick = (emojiData) => {
        setData('content', data.content + emojiData.emoji);
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [currentThread]);

    const handleReply = (e) => {
        e.preventDefault();
        if (!data.content && !data.image) return;

        post(route('messages.store'), {
            onSuccess: () => {
                reset('content', 'image');
                setImagePreview(null);
            },
            forceFormData: true,
            preserveScroll: true
        });
    };

    const selectThread = (thread) => {
        setSelectedThreadUser(thread.user);
        setData({
            content: '',
            receiver_id: thread.user.id,
            event_id: thread.lastMessage.event_id,
            image: null
        });
        setShowList(false);

        // Mark as read if needed
        const hasUnread = thread.allMessages.some(m => !m.is_read && m.receiver_id === auth.user.id);
        if (hasUnread) {
            router.post(route('messages.read'), {
                sender_id: thread.user.id
            }, {
                preserveScroll: true
            });
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setData('image', file);
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const startNewConversation = (user) => {
        setSelectedThreadUser(user);
        setData({
            content: '',
            receiver_id: user.id,
            event_id: null,
            image: null
        });
        setShowNewMessageModal(false);
        setShowList(false);
    };

    const fetchUsers = async () => {
        try {
            const response = await fetch(route('messages.users'));
            const users = await response.json();
            setAllUsers(users);
            setShowNewMessageModal(true);
        } catch (error) {
            console.error("Failed to fetch users", error);
        }
    };

    const filteredUsers = allUsers.filter(u =>
        u.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(userSearchTerm.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-primary/10 rounded-2xl border border-primary/20">
                            <MessageSquare className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h2 className="font-extrabold text-2xl sm:text-3xl text-foreground leading-tight tracking-tight italic uppercase">
                                Message <span className="text-primary italic">Nexus</span>
                            </h2>
                            <p className="text-[8px] sm:text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em] sm:tracking-[0.3em]">Secure Galactic Uplink</p>
                        </div>
                    </div>
                    <button
                        onClick={fetchUsers}
                        className="flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-primary text-primary-foreground rounded-xl sm:rounded-2xl font-black text-[10px] sm:text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/25"
                    >
                        <Plus className="w-4 h-4" /> 
                        <span className="hidden sm:inline">New Transmission</span>
                    </button>
                </div>
            }
        >
            <Head title="Messaging - Eventify Nexus" />

            <div className="flex flex-col lg:flex-row gap-8 h-[calc(100vh-200px)] min-h-[600px]">

                {/* Threads Sidebar */}
                <div className={`lg:w-1/3 flex flex-col gap-6 h-full ${!showList ? 'hidden lg:flex' : 'flex'}`}>
                    <div className="relative group flex-shrink-0">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Filter transmissions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/5 border-white/10 focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-12 py-4 text-xs font-bold uppercase tracking-widest text-foreground placeholder:text-slate-600 transition-all"
                        />
                    </div>

                    <div className="flex-grow overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                        {sortedThreads.map(thread => {
                            const unreadCount = thread.allMessages.filter(m => !m.is_read && m.receiver_id === auth.user.id).length;
                            return (
                                <button
                                    key={thread.user.id}
                                    onClick={() => selectThread(thread)}
                                    className={`w-full text-left p-5 rounded-[2rem] border transition-all relative group overflow-hidden ${selectedThreadUser?.id === thread.user.id
                                        ? 'bg-primary/20 border-primary/40 shadow-[0_0_30px_-10px_rgba(var(--primary-rgb),0.3)]'
                                        : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'}`}
                                >
                                    {selectedThreadUser?.id === thread.user.id && (
                                        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-primary rounded-r-full" />
                                    )}
                                    <div className="flex items-center gap-4 relative z-10">
                                        <div className="relative">
                                            <div className="w-14 h-14 rounded-2xl border border-white/10 bg-slate-800 flex items-center justify-center font-black text-xl text-primary overflow-hidden shadow-inner">
                                                {thread.user.name.charAt(0)}
                                            </div>
                                            {unreadCount > 0 && (
                                                <div className="absolute -top-2 -right-2 min-w-[20px] h-5 bg-primary text-primary-foreground text-[10px] font-black rounded-full border-2 border-[#0B0D17] flex items-center justify-center px-1 animate-bounce">
                                                    {unreadCount}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-grow min-w-0">
                                            <div className="flex justify-between items-center mb-1">
                                                <p className="text-sm font-black text-foreground uppercase truncate">{thread.user.name}</p>
                                                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">
                                                    {new Date(thread.lastMessage.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                                </span>
                                            </div>
                                            <p className={`text-[11px] truncate italic ${unreadCount > 0 ? 'text-foreground font-bold opacity-100' : 'text-slate-400 opacity-60'}`}>
                                                {thread.lastMessage.sender_id === auth.user.id ? 'Outgoing: ' : 'Incoming: '}
                                                {thread.lastMessage.image_path ? '📷 Visual Attachment' : thread.lastMessage.content}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                        {sortedThreads.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                                <Inbox className="w-12 h-12 mb-4 opacity-20" />
                                <p className="text-xs font-black uppercase tracking-[0.2em]">Silence in Sector 7G</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Chat Area */}
                <div className={`lg:w-2/3 flex flex-col h-full ${showList ? 'hidden lg:flex' : 'flex'}`}>
                    {selectedThreadUser ? (
                        <div className="flex flex-col h-full bg-card/40 border border-border/20 rounded-[3rem] overflow-hidden shadow-2xl relative">
                            {/* Chat Header */}
                            <div className="p-4 sm:p-6 border-b border-border/10 bg-card/60 backdrop-blur-xl flex items-center justify-between flex-shrink-0 z-20">
                                <div className="flex items-center gap-3 sm:gap-4">
                                    <button onClick={() => setShowList(true)} className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-white transition-colors">
                                        <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </button>
                                    <div className="relative">
                                        <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center font-black text-lg sm:text-xl text-primary-foreground shadow-lg shadow-primary/20">
                                            {selectedThreadUser.name.charAt(0)}
                                        </div>
                                        <div className="absolute -bottom-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-emerald-500 rounded-full border-2 border-background" />
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="text-sm sm:text-lg font-black text-foreground uppercase tracking-tighter italic truncate">{selectedThreadUser.name}</h3>
                                        <div className="flex items-center gap-1.5 sm:gap-2">
                                            <span className="flex h-1.5 w-1.5 sm:h-2 sm:w-2 relative">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 sm:h-2 sm:w-2 bg-emerald-500"></span>
                                            </span>
                                            <p className="text-[8px] sm:text-[9px] text-emerald-400 font-black uppercase tracking-[0.1em] sm:tracking-[0.2em]">Active Uplink</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 sm:gap-2">
                                    <button 
                                        onClick={() => startCall('audio')}
                                        className="p-2 sm:p-3 bg-white/5 text-slate-400 rounded-lg sm:rounded-xl hover:text-white hover:bg-emerald-500/20 hover:text-emerald-500 transition-all transform hover:scale-110 active:scale-95"
                                    >
                                        <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </button>
                                    <button 
                                        onClick={() => startCall('video')}
                                        className="p-2 sm:p-3 bg-white/5 text-slate-400 rounded-lg sm:rounded-xl hover:text-white hover:bg-violet-500/20 hover:text-violet-500 transition-all transform hover:scale-110 active:scale-95"
                                    >
                                        <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </button>
                                    <button className="hidden sm:block p-3 bg-white/5 text-slate-400 rounded-xl hover:text-white hover:bg-white/10 transition-all"><MoreVertical className="w-4 h-4" /></button>
                                </div>
                            </div>

                            {/* Chat Messages */}
                            <div
                                ref={scrollRef}
                                className="flex-grow overflow-y-auto p-8 space-y-6 flex flex-col bg-background/50 backdrop-blur-sm custom-scrollbar"
                            >
                                {currentThread ? (
                                    [...currentThread.allMessages].reverse().map((msg, idx) => {
                                        const isMe = msg.sender_id === auth.user.id;
                                        return (
                                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} w-full group/msg animate-reveal`}>
                                                <div className={`max-w-[85%] md:max-w-[70%] space-y-2`}>
                                                    <div className={`p-5 rounded-[2rem] shadow-xl relative transition-all hover:scale-[1.01] ${isMe
                                                        ? 'bg-primary text-primary-foreground rounded-tr-none'
                                                        : 'bg-muted/50 border border-border text-foreground rounded-tl-none'}`}>

                                                        {msg.image_path && (
                                                            <div className="mb-4 overflow-hidden rounded-2xl border border-black/10 group">
                                                                <img
                                                                    src={`/storage/${msg.image_path}`}
                                                                    className="max-h-[350px] w-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-pointer"
                                                                    alt="Transmission Visual"
                                                                    onClick={() => window.open(`/storage/${msg.image_path}`)}
                                                                />
                                                            </div>
                                                        )}

                                                        {msg.content && <p className="text-sm font-medium leading-[1.6]">{msg.content}</p>}

                                                        <div className={`flex items-center gap-2 mt-3 opacity-60 text-[8px] font-black uppercase tracking-widest ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                            <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                            {isMe && (
                                                                <div className="flex">
                                                                    <CheckCheck className={`w-3 h-3 ${msg.is_read ? 'text-violet-300' : 'text-slate-300'}`} />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="flex-grow flex flex-col items-center justify-center text-slate-500 italic">
                                        <Zap className="w-12 h-12 mb-4 animate-pulse opacity-20" />
                                        <p className="text-xs font-black uppercase tracking-widest">Initial Transmission Pending...</p>
                                    </div>
                                )}
                            </div>

                            {/* Image Preview Overlay */}
                            {imagePreview && (
                                <div className="absolute bottom-[96px] left-8 right-8 p-4 bg-card/95 backdrop-blur-md border border-primary/30 rounded-3xl flex items-center gap-4 animate-in slide-in-from-bottom-5 duration-300 z-30 shadow-2xl">
                                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                                        <img src={imagePreview} className="w-full h-full object-cover" />
                                        <button
                                            onClick={() => { setData('image', null); setImagePreview(null); }}
                                            className="absolute top-1 right-1 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Visual Component Prepared</p>
                                        <p className="text-xs text-slate-400 truncate">{data.image?.name}</p>
                                    </div>
                                </div>
                            )}

                            {/* Chat Input */}
                            <div className="p-4 sm:p-8 border-t border-border/10 bg-card/60 backdrop-blur-md flex-shrink-0">
                                <form onSubmit={handleReply} className="flex items-end gap-2 sm:gap-4">
                                    <div className="flex gap-1.5 sm:gap-2">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current.click()}
                                            className="p-4 sm:p-5 bg-white/5 rounded-xl sm:rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/10 transition-all group"
                                        >
                                            <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 group-hover:scale-110 transition-transform" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                                            className="hidden md:flex p-5 bg-white/5 rounded-2xl text-slate-400 hover:text-primary hover:bg-primary/10 transition-all group relative"
                                        >
                                            <Smile className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                            {showEmojiPicker && (
                                                <div ref={emojiPickerRef} className="absolute bottom-full left-0 mb-4 z-[60]">
                                                    <EmojiPicker 
                                                        onEmojiClick={onEmojiClick}
                                                        theme="dark"
                                                        searchDisabled={false}
                                                        skinTonesDisabled
                                                    />
                                                </div>
                                            )}
                                        </button>
                                    </div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        onChange={handleFileChange}
                                        accept="image/*"
                                    />

                                    <div className="flex-grow relative">
                                        <textarea
                                            value={data.content}
                                            onChange={e => setData('content', e.target.value)}
                                            placeholder="Transmission..."
                                            className="w-full bg-white/5 border-white/10 focus:border-primary/50 focus:ring-primary/20 rounded-2xl sm:rounded-[2rem] py-4 sm:py-5 px-5 sm:px-8 text-xs sm:text-sm text-foreground placeholder:text-slate-600 resize-none min-h-[56px] sm:min-h-[64px] max-h-32 transition-all scrollbar-hide"
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleReply(e);
                                                }
                                            }}
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={processing || (!data.content && !data.image)}
                                        className="p-4 sm:p-5 bg-primary text-primary-foreground rounded-xl sm:rounded-2xl shadow-xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale disabled:scale-100"
                                    >
                                        <Send className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </button>
                                </form>
                                <div className="mt-3 sm:mt-4 flex justify-between items-center text-[8px] sm:text-[10px] font-black uppercase tracking-widest text-slate-600">
                                    <div className="flex gap-2 sm:gap-4 truncate mr-2">
                                        {errors.content && <span className="text-red-500 truncate">{errors.content}</span>}
                                        {errors.image && <span className="text-red-500 truncate">{errors.image}</span>}
                                    </div>
                                    <span className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                                        <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> <span className="hidden xs:inline">Encrypted Link</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-grow flex flex-col items-center justify-center bg-card/20 border-2 border-dashed border-border/10 rounded-[4rem]">
                            <div className="p-16 bg-primary/5 rounded-[4rem] mb-10 border border-primary/10 relative group">
                                <div className="absolute inset-0 bg-primary/20 blur-[80px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
                                <MessageSquare className="w-24 h-24 text-primary animate-pulse relative z-10" />
                                <div className="absolute -top-4 -right-4 w-12 h-12 bg-violet-600 rounded-2xl rotate-12 flex items-center justify-center animate-bounce shadow-xl">
                                    <Zap className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <h3 className="text-4xl font-black text-foreground uppercase tracking-tighter italic lg:text-5xl">Nexus Hub <span className="text-primary italic">Idle</span></h3>
                            <p className="text-[12px] text-slate-500 uppercase font-black tracking-[0.5em] mt-6 max-w-sm text-center leading-loose">
                                Re-establish communication link to continue galactic transmissions
                            </p>
                            <button
                                onClick={fetchUsers}
                                className="mt-12 px-10 py-5 bg-white/5 border border-white/10 text-foreground rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-white/10 transition-all flex items-center gap-3"
                            >
                                <Search className="w-4 h-4 text-primary" /> Seek New Contacts
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* New Message Modal */}
            {showNewMessageModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={() => setShowNewMessageModal(false)} />
                    <div className="relative w-full max-w-lg bg-card border border-border/50 rounded-[3rem] shadow-2xl overflow-hidden animate-reveal">
                        <div className="p-8 border-b border-border/10 flex items-center justify-between">
                            <h3 className="text-2xl font-black text-foreground uppercase italic">New Transmission</h3>
                            <button onClick={() => setShowNewMessageModal(false)} className="p-3 bg-white/5 text-slate-400 rounded-2xl hover:text-white transition-all"><X className="w-6 h-6" /></button>
                        </div>
                        <div className="p-8">
                            <div className="relative mb-8">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search by name or signal ID..."
                                    className="w-full bg-white/5 border-white/10 rounded-2xl pl-14 py-5 text-sm font-bold text-foreground placeholder:text-slate-600 italic"
                                    value={userSearchTerm}
                                    onChange={e => setUserSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="max-h-[400px] overflow-y-auto space-y-3 custom-scrollbar pr-2">
                                {filteredUsers.map(user => (
                                    <button
                                        key={user.id}
                                        onClick={() => startNewConversation(user)}
                                        className="w-full text-left p-5 bg-muted/30 hover:bg-primary/20 border border-border/50 hover:border-primary/50 rounded-3xl transition-all flex items-center gap-4 group"
                                    >
                                        <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center font-black text-xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors shadow-inner">
                                            {user.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-black text-foreground uppercase tracking-tight group-hover:translate-x-1 transition-transform">{user.name}</p>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{user.email}</p>
                                        </div>
                                    </button>
                                ))}
                                {filteredUsers.length === 0 && (
                                    <p className="text-center text-slate-500 py-10 italic uppercase font-black text-xs tracking-widest opacity-50">No signals detected in proximity</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Active Call UI */}
            {activeCall && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/90 backdrop-blur-2xl animate-in fade-in duration-500 p-4 sm:p-0">
                    <div className="w-full h-full sm:max-w-4xl sm:max-h-[800px] flex flex-col items-center justify-between py-12 px-6 sm:p-12 relative overflow-hidden bg-slate-950/40 sm:rounded-[4rem] border-white/5 sm:border">
                        {/* Background Aura */}
                        <div className="absolute inset-0 z-0 pointer-events-none">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[800px] h-[300px] sm:h-[800px] bg-primary/10 rounded-full blur-[80px] sm:blur-[120px] animate-pulse" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] sm:w-[600px] h-[200px] sm:h-[600px] bg-violet-600/5 rounded-full blur-[60px] sm:blur-[100px]" />
                        </div>

                        <div className="relative z-10 text-center space-y-4 sm:space-y-6">
                            <div className="relative mx-auto">
                                <div className="w-24 h-24 sm:w-40 sm:h-40 rounded-[2rem] sm:rounded-[3rem] bg-gradient-to-br from-primary to-violet-600 p-1 animate-pulse">
                                    <div className="w-full h-full rounded-[1.8rem] sm:rounded-[2.8rem] bg-slate-900 flex items-center justify-center font-black text-4xl sm:text-6xl text-primary overflow-hidden border border-white/10 shadow-2xl">
                                        {selectedThreadUser?.name.charAt(0)}
                                    </div>
                                </div>
                                <div className="absolute -bottom-1 -right-1 sm:-bottom-2 sm:-right-2 w-8 h-8 sm:w-10 sm:h-10 bg-emerald-500 rounded-lg sm:rounded-2xl flex items-center justify-center border-2 sm:border-4 border-slate-950 animate-bounce shadow-lg">
                                    <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                </div>
                            </div>
                            <div>
                                <h4 className="text-2xl sm:text-4xl font-black text-white uppercase italic tracking-tighter truncate max-w-[200px] sm:max-w-none mx-auto">{selectedThreadUser?.name}</h4>
                                <div className="flex items-center justify-center gap-2 sm:gap-3 mt-2 sm:mt-4 text-emerald-400 font-black uppercase text-[8px] sm:text-xs tracking-[0.2em] sm:tracking-[0.3em]">
                                    <span className="flex h-2 w-2 sm:h-3 sm:w-3 relative">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 sm:h-3 sm:w-3 bg-emerald-500"></span>
                                    </span>
                                    {activeCall === 'video' ? 'Secure Video Uplink' : 'Secure Audio Uplink'}
                                </div>
                            </div>
                        </div>

                        {/* Video Feed Placeholder (if video) */}
                        {activeCall === 'video' && (
                            <div className="absolute inset-0 z-0 bg-slate-900">
                                {remoteStream ? (
                                    <video 
                                        ref={remoteVideoRef} 
                                        autoPlay 
                                        playsInline 
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
                                        <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                                        <p className="text-primary font-black uppercase text-[10px] sm:text-xs tracking-[0.2em] sm:tracking-[0.3em] animate-pulse">Establishing Visual Link...</p>
                                    </div>
                                )}
                                
                                {/* Local Preview */}
                                {!isVideoOff && (
                                    <div className="absolute top-4 sm:top-8 right-4 sm:right-8 w-32 sm:w-48 aspect-video bg-black rounded-xl sm:rounded-2xl overflow-hidden border-2 border-primary/50 shadow-2xl z-20">
                                        <video 
                                            ref={localVideoRef} 
                                            autoPlay 
                                            muted 
                                            playsInline 
                                            className="w-full h-full object-cover scale-x-[-1]"
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="relative z-10 w-full max-w-md space-y-6 sm:space-y-8">
                            <div className="text-center font-mono text-3xl sm:text-4xl font-black text-white/50 tracking-widest tabular-nums italic">
                                {formatDuration(callDuration)}
                            </div>

                            <div className="flex items-center justify-center gap-4 sm:gap-6">
                                <button 
                                    onClick={() => setIsMuted(!isMuted)}
                                    className={`p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border transition-all transform hover:scale-110 active:scale-95 shadow-xl ${isMuted 
                                        ? 'bg-rose-500/10 border-rose-500/50 text-rose-500' 
                                        : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
                                >
                                    {isMuted ? <MicOff className="w-6 h-6 sm:w-8 sm:h-8" /> : <Mic className="w-6 h-6 sm:w-8 sm:h-8" />}
                                </button>
                                
                                <button 
                                    onClick={endCall}
                                    className="p-6 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] bg-rose-600 text-white shadow-2xl shadow-rose-900/40 transform hover:scale-110 active:scale-90 hover:rotate-6 sm:hover:rotate-12 transition-all flex items-center justify-center"
                                >
                                    <PhoneOff className="w-8 h-8 sm:w-10 sm:h-10" />
                                </button>

                                {activeCall === 'video' ? (
                                    <button 
                                        onClick={() => setIsVideoOff(!isVideoOff)}
                                        className={`p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border transition-all transform hover:scale-110 active:scale-95 shadow-xl ${isVideoOff 
                                            ? 'bg-rose-500/10 border-rose-500/50 text-rose-500' 
                                            : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}
                                    >
                                        {isVideoOff ? <VideoOff className="w-6 h-6 sm:w-8 sm:h-8" /> : <Video className="w-6 h-6 sm:w-8 sm:h-8" />}
                                    </button>
                                ) : (
                                    <button className="p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all transform hover:scale-110 opacity-40 grayscale">
                                        <Maximize2 className="w-6 h-6 sm:w-8 sm:h-8" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Floating Labels */}
                        <div className="absolute bottom-6 sm:bottom-8 left-6 sm:left-8 flex items-center gap-2 sm:gap-3 text-[8px] sm:text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] sm:tracking-[0.3em]">
                            <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-primary" /> Nexus Encrypted Protocol
                        </div>
                    </div>
                </div>
            )}

            {/* Incoming Call Dialog */}
            {isIncomingCall && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-950/80 backdrop-blur-xl animate-in zoom-in duration-300">
                    <div className="bg-card border border-primary/30 w-full max-w-sm rounded-[3rem] p-10 text-center shadow-[0_0_50px_-12px_rgba(var(--primary-rgb),0.5)]">
                        <div className="relative mx-auto mb-8 w-24 h-24">
                            <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                            <div className="relative w-full h-full rounded-2xl bg-gradient-to-br from-primary to-violet-600 flex items-center justify-center font-black text-3xl text-primary-foreground shadow-2xl">
                                {callingUser?.name.charAt(0)}
                            </div>
                        </div>
                        <h4 className="text-2xl font-black text-white uppercase italic mb-2">{callingUser?.name}</h4>
                        <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em] mb-10 animate-pulse">Incoming Transmission...</p>
                        
                        <div className="flex gap-4">
                            <button 
                                onClick={handleRejectCall}
                                className="flex-1 py-5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all"
                            >
                                Reject
                            </button>
                            <button 
                                onClick={handleAnswerCall}
                                className="flex-1 py-5 bg-emerald-500 text-white rounded-3xl font-black text-xs uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2"
                            >
                                <Phone className="w-4 h-4 fill-white" /> Access
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Audio Call Stream (Hidden) */}
            {activeCall === 'audio' && remoteStream && (
                <audio ref={remoteVideoRef} autoPlay />
            )}
        </AuthenticatedLayout>
    );
}

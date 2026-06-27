import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const ReelFeed = ({ items = [], onLike, onSave, emptyMessage = 'No videos yet.' }) => {
  const videoRefs = useRef(new Map())
  const [likedVideos, setLikedVideos] = useState(new Set())
  const [savedVideos, setSavedVideos] = useState(new Set())

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target
          if (!(video instanceof HTMLVideoElement)) return
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            video.play().catch(() => { /* ignore autoplay errors */ })
          } else {
            video.pause()
          }
        })
      },
      { threshold: [0, 0.25, 0.6, 0.9, 1] }
    )
    
    videoRefs.current.forEach((vid) => observer.observe(vid))
    return () => observer.disconnect()
  }, [items])

  const setVideoRef = (id) => (el) => {
    if (!el) { 
      videoRefs.current.delete(id)
      return 
    }
    videoRefs.current.set(id, el)
  }

  const handleLike = (item) => {
    const newLiked = new Set(likedVideos)
    if (newLiked.has(item._id)) {
      newLiked.delete(item._id)
    } else {
      newLiked.add(item._id)
    }
    setLikedVideos(newLiked)
    onLike && onLike(item)
  }

  const handleSave = (item) => {
    const newSaved = new Set(savedVideos)
    if (newSaved.has(item._id)) {
      newSaved.delete(item._id)
    } else {
      newSaved.add(item._id)
    }
    setSavedVideos(newSaved)
    onSave && onSave(item)
  }

  return (
    <div className="min-h-screen bg-background-dark overflow-hidden">
      <div className="h-screen snap-y snap-mandatory overflow-y-scroll" role="list">
        
        {/* Empty State */}
        {items.length === 0 && (
          <div className="h-screen flex items-center justify-center">
            <div className="text-center space-y-6 px-6">
              <div className="text-primary/30 mb-2">
                <svg className="w-24 h-24 mx-auto" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M2 6a2 2 0 012-2h6l2 2h6a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-white">No content yet</h2>
              <p className="text-gray-400 text-lg">{emptyMessage}</p>
            </div>
          </div>
        )}

        {/* Video Feed */}
        {items.map((item) => (
          <section 
            key={item._id} 
            className="h-screen w-full relative snap-start snap-always" 
            role="listitem"
          >
            {/* Video Element */}
            <video
              ref={setVideoRef(item._id)}
              className="w-full h-full object-cover"
              src={item.video}
              muted
              playsInline
              loop
              preload="metadata"
            />

            {/* Overlay */}
            <div className="absolute inset-0 flex">
              {/* Gradient Background */}
              <div 
                className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/40 to-transparent pointer-events-none" 
                aria-hidden="true" 
              />

              {/* Content Area (Left Side) */}
              <div className="flex-1 flex items-end p-5 sm:p-8">
                <div className="space-y-4 max-w-sm">
                  {/* Description */}
                  <p 
                    className="text-white text-base sm:text-lg font-semibold leading-relaxed drop-shadow-lg line-clamp-4" 
                    title={item.description}
                  >
                    {item.description}
                  </p>
                  
                  {/* Visit Store Button */}
                  {item.foodPartner && (
                    <Link 
                      className="inline-flex items-center gap-2 bg-white/90 hover:bg-white text-background-dark font-bold py-3 px-6 rounded-full shadow-xl hover:scale-105 transition-all text-sm" 
                      to={"/food-partner/" + item.foodPartner} 
                      aria-label="Visit store"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                      Visit Store
                    </Link>
                  )}
                </div>
              </div>

              {/* Actions Area (Right Side) */}
              <div className="flex flex-col justify-end items-center p-5 sm:p-8 space-y-7">
                
                {/* Like Button */}
                <div className="flex flex-col items-center space-y-2">
                  <button
                    onClick={() => handleLike(item)}
                    className={`w-14 h-14 flex items-center justify-center rounded-full transition-all duration-300 shadow-lg ${
                      likedVideos.has(item._id) 
                        ? 'bg-primary text-white scale-110 shadow-primary/40' 
                        : 'bg-white/10 backdrop-blur-md hover:bg-white/20 text-white'
                    }`}
                    aria-label="Like"
                  >
                    <svg 
                      width="26" 
                      height="26" 
                      viewBox="0 0 24 24" 
                      fill={likedVideos.has(item._id) ? 'currentColor' : 'none'} 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    >
                      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-8.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
                    </svg>
                  </button>
                  <span className="text-white text-sm font-bold drop-shadow-md">
                    {(item.likeCount ?? item.likesCount ?? item.likes ?? 0) + (likedVideos.has(item._id) ? 1 : 0)}
                  </span>
                </div>

                {/* Save/Bookmark Button */}
                <div className="flex flex-col items-center space-y-2">
                  <button
                    onClick={() => handleSave(item)}
                    className={`w-14 h-14 flex items-center justify-center rounded-full transition-all duration-300 shadow-lg ${
                      savedVideos.has(item._id) 
                        ? 'bg-accent text-white scale-110 shadow-accent/40' 
                        : 'bg-white/10 backdrop-blur-md hover:bg-white/20 text-white'
                    }`}
                    aria-label="Bookmark"
                  >
                    <svg 
                      width="26" 
                      height="26" 
                      viewBox="0 0 24 24" 
                      fill={savedVideos.has(item._id) ? 'currentColor' : 'none'} 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                    >
                      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
                    </svg>
                  </button>
                  <span className="text-white text-sm font-bold drop-shadow-md">
                    {(item.savesCount ?? item.bookmarks ?? item.saves ?? 0) + (savedVideos.has(item._id) ? 1 : 0)}
                  </span>
                </div>

                {/* Comments Button */}
                <div className="flex flex-col items-center space-y-2">
                  <button 
                    className="w-14 h-14 flex items-center justify-center bg-white/10 backdrop-blur-md hover:bg-white/20 text-white rounded-full shadow-lg transition-all duration-300" 
                    aria-label="Comments"
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4z" />
                    </svg>
                  </button>
                  <span className="text-white text-sm font-bold drop-shadow-md">
                    {item.commentsCount ?? (Array.isArray(item.comments) ? item.comments.length : 0)}
                  </span>
                </div>

              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}

export default ReelFeed

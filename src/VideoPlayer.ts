export interface TVCPlayerOptions {
  /**
   * Thời gian (giây) trước khi kết thúc video hiện tại để bắt đầu chuyển cảnh.
   * Default: 0.3
   */
  transitionTime?: number;
  /**
   * Tự động phát khi load playlist.
   * Default: false
   */
  autoPlay?: boolean;
}

export class TVCPlayer {
  private container: HTMLElement;
  private video1: HTMLVideoElement;
  private video2: HTMLVideoElement;
  private playlist: string[] = [];
  private currentIndex: number = 0;

  // 1 hoặc 2, cho biết video nào đang active (hiển thị cho user)
  private activeBuffer: 1 | 2 = 1;

  private isTransitioning: boolean = false;

  private options: TVCPlayerOptions;

  constructor(container: HTMLElement, options?: TVCPlayerOptions) {
    this.container = container;
    this.options = {
      transitionTime: 0.3,
      autoPlay: false,
      ...options
    };

    // Setup container styles if needed
    this.container.style.position = 'relative';
    this.container.style.overflow = 'hidden';

    // Init buffers
    this.video1 = this.createVideoElement('video-buffer-1');
    this.video2 = this.createVideoElement('video-buffer-2');

    // Mặc định video1 hiển thị, video2 ẩn
    this.video1.style.opacity = '1';
    this.video1.style.zIndex = '2';

    this.video2.style.opacity = '0';
    this.video2.style.zIndex = '1';

    this.container.appendChild(this.video1);
    this.container.appendChild(this.video2);
  }

  /**
   * Tạo thẻ video với các settings mặc định
   */
  private createVideoElement(id: string): HTMLVideoElement {
    const video = document.createElement('video');
    video.id = id;
    video.style.position = 'absolute';
    video.style.top = '0';
    video.style.left = '0';
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'cover';
    // Quan trọng cho preload
    video.preload = 'auto';
    video.muted = false;
    video.playsInline = true;

    // Event listeners
    video.addEventListener('timeupdate', () => this.onTimeUpdate(video));
    video.addEventListener('ended', () => this.onVideoEnded(video));
    video.addEventListener('error', (e) => this.onVideoError(video, e));
    video.addEventListener('canplaythrough', () => this.onCanPlayThrough());

    return video;
  }

  /**
   * Load danh sách URL và chuẩn bị playback
   */
  public loadPlaylist(urls: string[]) {
    if (urls.length === 0) return;
    this.playlist = urls;
    this.currentIndex = 0;
    this.activeBuffer = 1;
    this.isTransitioning = false;

    // Reset UI
    this.video1.style.opacity = '1';
    this.video1.style.zIndex = '2';
    this.video2.style.opacity = '0';
    this.video2.style.zIndex = '1';
    this.video1.currentTime = 0;
    this.video2.currentTime = 0;

    // Load video đầu tiên vào Buffer 1
    this.video1.src = this.playlist[0];
    this.video1.load();

    // Preload video thứ 2 vào Buffer 2 (nếu có)
    if (this.playlist.length > 1) {
      this.video2.src = this.playlist[1];
      this.video2.load();
    }

    if (this.options.autoPlay) {
      this.play();
    }
  }

  public play() {
    const activeVideo = this.getActiveVideo();
    activeVideo.play().catch(e => console.error("Play failed:", e));
  }

  public pause() {
    this.video1.pause();
    this.video2.pause();
  }

  public setVolume(vol: number) {
    this.video1.volume = vol;
    this.video2.volume = vol;
  }

  public next() {
    // Force switch to next video immediately
    this.switchVideo();
  }

  /**
   * Logic check transition point
   */
  private onTimeUpdate(video: HTMLVideoElement) {
    // Chỉ xử lý nếu video này đang là active buffer
    if (!this.isActiveVideo(video)) return;

    // Nếu đang transition rồi thì thôi
    if (this.isTransitioning) return;

    const remaining = video.duration - video.currentTime;
    const transitionThreshold = this.options.transitionTime!;

    // Nếu còn ít thời gian (0.2 - 0.5s) và playlist còn video tiếp theo
    if (remaining <= transitionThreshold && remaining > 0) {
      this.tryStartTransition();
    }
  }

  private tryStartTransition() {
    // Check xem có video tiếp theo để play không
    // Check xem có video tiếp theo để play không

    // Nếu chỉ có 1 video hoặc playlist hết (nếu không loop), tùy logic. 
    // Ở đây ta assume loop playlist hoặc ít nhất có video kế.

    if (this.playlist.length <= 1) return;

    const nextVideo = this.getInactiveVideo();

    // Chỉ switch nếu nextVideo đã sẵn sàng hoặc load đủ data
    // readyState >= 3 (HAVE_FUTURE_DATA)
    if (nextVideo.readyState >= 3) {
      this.switchVideo();
    } else {
      console.warn('Next video not ready, waiting for ended event or buffer');
      // Nếu chưa ready, có thể đợi event ended của current video để switch cứng
    }
  }

  /**
   * Thực hiện switch buffer:
   * 1. Play video dự bị
   * 2. Đổi z-index/opacity
   * 3. Update state
   * 4. Preload next của next
   */
  private switchVideo() {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    const nextVideo = this.getInactiveVideo();
    const currentVideo = this.getActiveVideo();

    // 1. Play next video
    nextVideo.play().then(() => {
      // 2. Swap Visualization
      // Hiện next video
      nextVideo.style.zIndex = '2';
      nextVideo.style.opacity = '1';

      // Ẩn current video (có thể delay nhẹ nếu muốn crossfade mượt hơn, 
      // nhưng requirements yêu cầu gapless play() rồi swap)
      currentVideo.style.zIndex = '1';
      currentVideo.style.opacity = '0';

      // Dừng video cũ để tiết kiệm resource
      currentVideo.pause();
      currentVideo.currentTime = 0;

      // 3. Update State
      this.activeBuffer = this.activeBuffer === 1 ? 2 : 1;
      this.currentIndex = (this.currentIndex + 1) % this.playlist.length;
      this.isTransitioning = false;

      // 4. Preload next buffer
      this.preloadNext();

    }).catch(e => {
      console.error("Failed to play next video", e);
      this.isTransitioning = false;
    });
  }

  private preloadNext() {
    const nextIndex = (this.currentIndex + 1) % this.playlist.length;
    const url = this.playlist[nextIndex];
    const inactiveVideo = this.getInactiveVideo();

    if (inactiveVideo.src !== url && window.location.origin + '/' + url !== inactiveVideo.src) {
      inactiveVideo.src = url;
      inactiveVideo.load();
    }
  }

  private onVideoEnded(video: HTMLVideoElement) {
    // Fallback: Nếu timeupdate bị lỡ hoặc video quá ngắn, 
    // sự kiện ended sẽ đảm bảo chuyển video.
    if (this.isActiveVideo(video)) {
      console.log('Video ended, forcing switch if not transitioned');
      this.tryStartTransition();
    }
  }

  private onVideoError(video: HTMLVideoElement, e: Event) {
    if (this.isActiveVideo(video)) {
      console.error('Video error on active buffer, skipping...', e);
      this.next();
    } else {
      console.error('Video error on preload buffer', e);
      // Có thể thử load lại hoặc skip index
    }
  }

  private onCanPlayThrough() {
    // Video đã buffer đủ. Có thể dùng để update UI loading state nếu cần.
  }

  // Helpers
  private getActiveVideo(): HTMLVideoElement {
    return this.activeBuffer === 1 ? this.video1 : this.video2;
  }

  private getInactiveVideo(): HTMLVideoElement {
    return this.activeBuffer === 1 ? this.video2 : this.video1;
  }

  private isActiveVideo(video: HTMLVideoElement): boolean {
    return video === this.getActiveVideo();
  }
}

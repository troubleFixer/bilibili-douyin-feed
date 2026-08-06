// ==UserScript==
// @name         B站抖音式刷视频 - 自动推荐流
// @namespace    http://tampermonkey.net/
// @version      2.3.0
// @description  抖音式竖屏刷B站推荐视频，WASD键盘控制（W上S下A快退D快进），配合B站推荐API实现无限刷
// @author       You
// @match        *://www.bilibili.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @run-at       document-end
// @license      MIT
// ==/UserScript==

(function () {
    'use strict';
    if (window.top !== window.self) return;

    // ========== MD5 (WBI签名用) ==========
    function md5(str) {
        function add32(a, b) { return (a + b) & 0xFFFFFFFF; }
        function rol(n, c) { return (n << c) | (n >>> (32 - c)); }
        function cmn(q, a, b, x, s, t) { return add32(rol(add32(add32(a, q), add32(x, t)), s), b); }
        function ff(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
        function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t); }
        function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
        function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t); }

        function toHex(n) {
            var s = '', h = '0123456789abcdef';
            for (var i = 0; i < 4; i++) {
                s += h.charAt((n >> (i * 8 + 4)) & 0x0F) + h.charAt((n >> (i * 8)) & 0x0F);
            }
            return s;
        }

        var n = str.length * 8;
        var x = [];
        for (var i = 0; i < str.length; i++) {
            x[i >> 2] |= str.charCodeAt(i) << ((i % 4) * 8);
        }
        x[str.length >> 2] |= 0x80 << ((str.length % 4) * 8);
        x[(((str.length + 8) >> 6) << 4) + 14] = n;

        var a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;

        for (var j = 0; j < x.length; j += 16) {
            var oa = a, ob = b, oc = c, od = d;

            a = ff(a, b, c, d, x[j], 7, -680876936);
            d = ff(d, a, b, c, x[j + 1], 12, -389564586);
            c = ff(c, d, a, b, x[j + 2], 17, 606105819);
            b = ff(b, c, d, a, x[j + 3], 22, -1044525330);
            a = ff(a, b, c, d, x[j + 4], 7, -1732584193);
            d = ff(d, a, b, c, x[j + 5], 12, -271733879);
            c = ff(c, d, a, b, x[j + 6], 17, -1958414417);
            b = ff(b, c, d, a, x[j + 7], 22, 42063);
            a = ff(a, b, c, d, x[j + 8], 7, -176418897);
            d = ff(d, a, b, c, x[j + 9], 12, 1200080426);
            c = ff(c, d, a, b, x[j + 10], 17, -1473231341);
            b = ff(b, c, d, a, x[j + 11], 22, -45705983);
            a = ff(a, b, c, d, x[j + 12], 7, 1770035416);
            d = ff(d, a, b, c, x[j + 13], 12, -1958414417);
            c = ff(c, d, a, b, x[j + 14], 17, -42063);
            b = ff(b, c, d, a, x[j + 15], 22, -1990404162);

            a = gg(a, b, c, d, x[j + 1], 5, -17442992);
            d = gg(d, a, b, c, x[j + 6], 9, -239997841);
            c = gg(c, d, a, b, x[j + 11], 14, 2104586790);
            b = gg(b, c, d, a, x[j], 20, -1854891766);
            a = gg(a, b, c, d, x[j + 5], 5, -1069501632);
            d = gg(d, a, b, c, x[j + 10], 9, 681279174);
            c = gg(c, d, a, b, x[j + 15], 14, -358537222);
            b = gg(b, c, d, a, x[j + 4], 20, -722521979);
            a = gg(a, b, c, d, x[j + 9], 5, 76029189);
            d = gg(d, a, b, c, x[j + 14], 9, -640364487);
            c = gg(c, d, a, b, x[j + 3], 14, -421815835);
            b = gg(b, c, d, a, x[j + 8], 20, 530742520);
            a = gg(a, b, c, d, x[j + 13], 5, -995338651);
            d = gg(d, a, b, c, x[j + 2], 9, -198630844);
            c = gg(c, d, a, b, x[j + 7], 14, 1126891415);
            b = gg(b, c, d, a, x[j + 12], 20, -1416354905);

            a = hh(a, b, c, d, x[j + 5], 4, -57434055);
            d = hh(d, a, b, c, x[j + 8], 11, 1700485571);
            c = hh(c, d, a, b, x[j + 11], 16, -1894986606);
            b = hh(b, c, d, a, x[j + 14], 23, -1051523);
            a = hh(a, b, c, d, x[j + 1], 4, -2054922799);
            d = hh(d, a, b, c, x[j + 4], 11, 1873313359);
            c = hh(c, d, a, b, x[j + 7], 16, -30611744);
            b = hh(b, c, d, a, x[j + 10], 23, -1560198380);
            a = hh(a, b, c, d, x[j + 13], 4, 1309151649);
            d = hh(d, a, b, c, x[j], 11, -145523070);
            c = hh(c, d, a, b, x[j + 3], 16, -1120210379);
            b = hh(b, c, d, a, x[j + 6], 23, 718787259);
            a = hh(a, b, c, d, x[j + 9], 4, -343485551);
            d = hh(d, a, b, c, x[j + 12], 11, 1163531501);
            c = hh(c, d, a, b, x[j + 15], 16, -1444681467);
            b = hh(b, c, d, a, x[j + 2], 23, -51403784);

            a = ii(a, b, c, d, x[j], 6, -378558);
            d = ii(d, a, b, c, x[j + 7], 10, -2022574463);
            c = ii(c, d, a, b, x[j + 14], 15, 1839030562);
            b = ii(b, c, d, a, x[j + 5], 21, -35309556);
            a = ii(a, b, c, d, x[j + 12], 6, -1530992060);
            d = ii(d, a, b, c, x[j + 3], 10, 1272893353);
            c = ii(c, d, a, b, x[j + 10], 15, -155497632);
            b = ii(b, c, d, a, x[j + 1], 21, -1094730640);
            a = ii(a, b, c, d, x[j + 8], 6, 681279174);
            d = ii(d, a, b, c, x[j + 15], 10, -358537222);
            c = ii(c, d, a, b, x[j + 6], 15, -722521979);
            b = ii(b, c, d, a, x[j + 13], 21, 76029189);
            a = ii(a, b, c, d, x[j + 4], 6, -640364487);
            d = ii(d, a, b, c, x[j + 11], 10, -421815835);
            c = ii(c, d, a, b, x[j + 2], 15, 530742520);
            b = ii(b, c, d, a, x[j + 9], 21, -995338651);

            a = add32(a, oa);
            b = add32(b, ob);
            c = add32(c, oc);
            d = add32(d, od);
        }

        return toHex(a) + toHex(b) + toHex(c) + toHex(d);
    }

    // ========== 工具函数 ==========
    function fmtNum(n) {
        if (!n) return '0';
        if (n >= 1e8) return (n / 1e8).toFixed(1) + '亿';
        if (n >= 1e4) return (n / 1e4).toFixed(1) + '万';
        return n.toString();
    }
    function getCookie(n) {
        var m = document.cookie.match(new RegExp('(^| )' + n + '=([^;]+)'));
        return m ? decodeURIComponent(m[2]) : '';
    }

    // ========== WBI签名 ==========
    const mixinTab = [
        46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35,
        27, 43, 5, 49, 33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13,
        37, 48, 7, 16, 24, 55, 40, 61, 26, 17, 0, 1, 60, 51, 30, 4,
        22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11, 36, 20, 34, 44, 52
    ];
    const wbi = {
        imgKey: '', subKey: '', ready: false,
        async init() {
            if (this.ready) return;
            try {
                var r = await fetch('https://api.bilibili.com/x/web-interface/nav', { credentials: 'include' });
                var d = await r.json();
                if (d.code === 0 && d.data && d.data.wbi_img) {
                    this.imgKey = d.data.wbi_img.img_url.split('/').pop().split('.')[0];
                    this.subKey = d.data.wbi_img.sub_url.split('/').pop().split('.')[0];
                    this.ready = true;
                    console.log('[B站刷视频] WBI签名就绪');
                }
            } catch (e) {
                console.error('[B站刷视频] WBI初始化失败', e);
            }
        },
        getMixin(o) {
            return mixinTab.reduce(function (a, t) { return a + o.charAt(t); }, '').slice(0, 32);
        },
        sign(p) {
            if (!this.ready) return p;
            var mk = this.getMixin(this.imgKey + this.subKey);
            var t = Math.round(Date.now() / 1000);
            var f = {};
            Object.keys(p).sort().forEach(function (k) {
                var v = p[k];
                if (v == null) return;
                if (typeof v === 'string') v = v.replace(/[!'()*]/g, '');
                f[k] = v;
            });
            f.wts = t;
            var q = new URLSearchParams(f).toString();
            var wr = md5(q + mk);
            return Object.assign({}, f, { w_rid: wr });
        }
    };

    // ========== B站API ==========
    const API = {
        freshIdx: 1, freshIdx1h: 1,
        async getRecommend(ps) {
            if (!ps) ps = 10;
            await wbi.init();
            var p = {
                y_num: 0, fresh_type: 3, fetch_row: 1, version: 1, ps: ps,
                fresh_idx: this.freshIdx, fresh_idx_1h: this.freshIdx1h,
                homepage_ver: 1, platform: 'pc',
                screen: screen.width + '-' + screen.height,
                web_location: 1401.01
            };
            try {
                var sp = wbi.sign(p);
                var q = new URLSearchParams(sp).toString();
                var r = await fetch('https://api.bilibili.com/x/web-interface/wbi/index/top/feed/rcmd?' + q, {
                    credentials: 'include',
                    headers: { 'Referer': 'https://www.bilibili.com/' }
                });
                var d = await r.json();
                if (d.code === 0 && d.data && d.data.item) {
                    if (d.data.fresh_idx) this.freshIdx = d.data.fresh_idx;
                    if (d.data.fresh_idx_1h) this.freshIdx1h = d.data.fresh_idx_1h;
                    return d.data.item.filter(function (i) {
                        return i.bvid && i.goto === 'av' && !i.is_ad;
                    });
                }
                return [];
            } catch (e) {
                console.warn('[B站刷视频] 推荐API失败，降级到热门API', e);
                return this.getPopular();
            }
        },
        async getPopular(pn, ps) {
            if (!pn) pn = 1;
            if (!ps) ps = 20;
            try {
                var r = await fetch('https://api.bilibili.com/x/web-interface/popular?pn=' + pn + '&ps=' + ps, {
                    credentials: 'include'
                });
                var d = await r.json();
                if (d.code === 0 && d.data && d.data.list) {
                    return d.data.list.map(function (i) {
                        return Object.assign({}, i, { goto: 'av', rcmd_reason: { content: '热门推荐' } });
                    });
                }
                return [];
            } catch (e) { return []; }
        },
        getCsrf() { return getCookie('bili_jct'); },
        async like(bvid, t) {
            if (!t) t = 1;
            try {
                var f = new FormData();
                f.append('bvid', bvid);
                f.append('like', t);
                f.append('csrf', this.getCsrf());
                var r = await fetch('https://api.bilibili.com/x/web-interface/like/add', {
                    method: 'POST', credentials: 'include', body: f
                });
                return await r.json();
            } catch (e) { return { code: -1 }; }
        },
        async coin(bvid, n) {
            if (!n) n = 1;
            try {
                var f = new FormData();
                f.append('bvid', bvid);
                f.append('multiply', n);
                f.append('select_like', 0);
                f.append('cross_domain', 'true');
                f.append('csrf', this.getCsrf());
                var r = await fetch('https://api.bilibili.com/x/web-interface/coin/add', {
                    method: 'POST', credentials: 'include', body: f
                });
                return await r.json();
            } catch (e) { return { code: -1 }; }
        },
        async fav(aid) {
            try {
                var mid = getCookie('DedeUserID');
                var fr = await fetch('https://api.bilibili.com/x/v3/fav/folder/created/list-all?up_mid=' + mid, {
                    credentials: 'include'
                });
                var fd = await fr.json();
                var id = '';
                if (fd.code === 0 && fd.data && fd.data.list && fd.data.list.length > 0) {
                    id = fd.data.list[0].id;
                }
                if (!id) return { code: -1 };
                var f = new FormData();
                f.append('rid', aid);
                f.append('type', 2);
                f.append('add_media_ids', id);
                f.append('csrf', this.getCsrf());
                var r = await fetch('https://api.bilibili.com/x/v3/fav/resource/deal', {
                    method: 'POST', credentials: 'include', body: f
                });
                return await r.json();
            } catch (e) { return { code: -1 }; }
        },
        async triple(bvid) {
            try {
                var f = new FormData();
                f.append('bvid', bvid);
                f.append('csrf', this.getCsrf());
                var r = await fetch('https://api.bilibili.com/x/web-interface/like/triple', {
                    method: 'POST', credentials: 'include', body: f
                });
                return await r.json();
            } catch (e) { return { code: -1 }; }
        }
    };

    // ========== 视频队列 ==========
    const Queue = {
        list: [], idx: -1, loading: false, history: [], disliked: new Set(),
        async loadMore(n) {
            if (!n) n = 10;
            if (this.loading) return;
            this.loading = true;
            try {
                var items = await API.getRecommend(n);
                var exist = new Set(this.list.map(function (v) { return v.bvid; }));
                var fresh = items.filter(function (i) {
                    return !exist.has(i.bvid) && !this.disliked.has(i.bvid);
                }.bind(this));
                this.list.push.apply(this.list, fresh);
                console.log('[B站刷视频] 加载' + fresh.length + '个视频，共' + this.list.length + '个');
            } catch (e) {
                console.error('[B站刷视频] 加载视频失败', e);
            }
            this.loading = false;
        },
        current() {
            return this.idx >= 0 && this.idx < this.list.length ? this.list[this.idx] : null;
        },
        hasNext() { return this.idx + 1 < this.list.length; },
        hasPrev() { return this.history.length > 0; },
        async next() {
            var c = this.current();
            if (c) this.history.push(c);
            this.idx++;
            if (this.list.length - this.idx < 5) this.loadMore(10);
            return this.current();
        },
        prev() {
            if (this.history.length > 0) {
                var p = this.history.pop();
                var i = this.list.findIndex(function (v) { return v.bvid === p.bvid; });
                if (i >= 0) { this.idx = i; } else { this.list.splice(this.idx, 0, p); }
                return p;
            }
            return null;
        },
        dislike() {
            var c = this.current();
            if (c) this.disliked.add(c.bvid);
        },
        async init() {
            await this.loadMore(10);
            if (this.list.length > 0) this.idx = 0;
        }
    };

    // ========== 播放器 ==========
    const Player = {
        container: null, iframe: null, video: null, onEnded: null, onTime: null,
        init(c) { this.container = c; },
        create(v, auto) {
            if (auto === undefined) auto = true;
            var f = document.createElement('iframe');
            f.src = 'https://www.bilibili.com/video/' + v.bvid + '?autoplay=' + (auto ? 1 : 0) + '&t=0';
            f.style.cssText = 'width:100%;height:100%;border:none;position:absolute;top:0;left:0;background:#000;';
            f.setAttribute('allow', 'autoplay;fullscreen;encrypted-media');
            f.scrolling = 'no';
            return f;
        },
        async play(v, dir) {
            if (!v) return;
            if (!dir) dir = 'down';
            this.video = v;
            var old = this.iframe;
            var nf = this.create(v, true);
            nf.style.opacity = '0';
            nf.style.transform = dir === 'down' ? 'translateY(40px) scale(0.92)' : 'translateY(-40px) scale(0.92)';
            nf.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
            nf.style.zIndex = '2';
            this.container.appendChild(nf);

            await new Promise(function (r) {
                nf.onload = function () { setTimeout(r, 600); };
                setTimeout(r, 5000);
            });

            this.cleanup(nf);
            this.listen(nf);

            requestAnimationFrame(function () {
                nf.style.opacity = '1';
                nf.style.transform = 'translateY(0) scale(1)';
                if (old) {
                    old.style.opacity = '0';
                    old.style.transform = dir === 'down' ? 'translateY(-40px) scale(0.92)' : 'translateY(40px) scale(0.92)';
                    old.style.zIndex = '1';
                }
            });

            var self = this;
            setTimeout(function () {
                if (old && old.parentNode) old.remove();
                self.iframe = nf;
            }, 450);
        },
        cleanup(f) {
            try {
                var d = f.contentDocument;
                if (!d) return;
                var s = d.createElement('style');
                s.textContent = `
                    .bili-header,#biliHeaderApp,.bili-header__bar,.header-channel,.nav-search-floor,
                    .rec-list,.recommended-swipe,.video-page-special-card,.video-page-special-card-small,.right-container,
                    .video-info,.video-desc,.video-toolbar,.video-tags,.up-info,.base-video-info,
                    .comment,#comment,.comment-app,.bili-footer,.footer,.ad-report,.banner-ad,
                    .share-fav-popup,.toast,.bangumi-info,.ep-list,.video-page-card-ad{display:none!important}
                    .bili-video,.bili-video-wrap,#playerWrap,.bpx-player-container,.bpx-player-video-wrap{width:100%!important;height:100vh!important;max-height:100vh!important}
                    .bili-video{padding:0!important;margin:0!important}.bili-video-wrap{margin:0!important}
                    body{overflow:hidden!important}.bpx-player-container{position:fixed!important;top:0!important;left:0!important}
                `;
                d.head.appendChild(s);
                setTimeout(function () {
                    try {
                        var v = d.querySelector('video');
                        if (v) {
                            v.muted = false;
                            v.play().catch(function () {
                                v.muted = true;
                                v.play().catch(function () {});
                            });
                        }
                    } catch (e) {}
                }, 1200);
            } catch (e) {}
        },
        listen(f) {
            try {
                var d = f.contentDocument;
                if (!d) return;
                var self = this;
                var trySetup = function () {
                    var v = d.querySelector('video');
                    if (!v) return false;
                    v.addEventListener('ended', function () {
                        if (self.onEnded) self.onEnded();
                    });
                    v.addEventListener('timeupdate', function () {
                        if (self.onTime) self.onTime(v.currentTime, v.duration);
                    });
                    if (v.paused) {
                        v.muted = false;
                        v.play().catch(function () {
                            v.muted = true;
                            v.play().catch(function () {});
                        });
                    }
                    return true;
                };
                var n = 0;
                var iv = setInterval(function () {
                    n++;
                    if (trySetup() || n > 20) clearInterval(iv);
                }, 500);
            } catch (e) {}
        },
        toggle() {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                if (v) {
                    if (v.paused) { v.play(); return 'playing'; }
                    else { v.pause(); return 'paused'; }
                }
            } catch (e) {}
            return null;
        },
        paused() {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                return v ? v.paused : true;
            } catch (e) { return true; }
        },
        curTime() {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                return v ? v.currentTime : 0;
            } catch (e) { return 0; }
        },
        duration() {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                return v ? v.duration : 0;
            } catch (e) { return 0; }
        },
        seek(sec) {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                if (v) {
                    v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + sec));
                    return v.currentTime;
                }
            } catch (e) {}
            return -1;
        },
        seekTo(t) {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                if (v) {
                    v.currentTime = Math.max(0, Math.min(v.duration, t));
                    return true;
                }
            } catch (e) {}
            return false;
        },
        setRate(r) {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                if (v) {
                    v.playbackRate = r;
                    if (v.paused) v.play().catch(function () {});
                    return true;
                }
            } catch (e) {}
            return false;
        },
        getRate() {
            try {
                var v = this.iframe && this.iframe.contentDocument && this.iframe.contentDocument.querySelector('video');
                return v ? v.playbackRate : 1;
            } catch (e) { return 1; }
        }
    };

    // ========== UI ==========
    const UI = {
        open: false, container: null, playerEl: null,
        liked: new Set(), coined: new Set(), faved: new Set(),
        rotateDeg: 0,
        init() {
            this.createEntry();
            this.createContainer();
            this.bindWheel();
            this.ensureEntry();
        },
        createEntry() {
            var b = document.createElement('div');
            b.id = 'bili-tiktok-entry';
            b.innerHTML = '🎬<br><span style="font-size:10px">刷视频</span>';
            b.style.cssText = 'position:fixed;right:24px;bottom:120px;width:56px;height:56px;background:linear-gradient(135deg,#fb7299,#ff85a2);color:#fff;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;z-index:2147483647;font-size:18px;box-shadow:0 4px 20px rgba(251,114,153,.5);transition:all .3s;font-weight:600;line-height:1.2;user-select:none;';
            var self = this;
            b.addEventListener('mouseenter', function () { b.style.transform = 'scale(1.1)'; });
            b.addEventListener('mouseleave', function () { b.style.transform = 'scale(1)'; });
            b.addEventListener('click', function () { self.openMode(); });
            document.body.appendChild(b);
        },
        ensureEntry() {
            var self = this;
            setInterval(function () {
                if (!self.open && !document.getElementById('bili-tiktok-entry')) {
                    self.createEntry();
                }
            }, 2000);
        },
        createContainer() {
            var c = document.createElement('div');
            c.id = 'bili-tiktok-container';
            c.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:#000;z-index:2147483646;display:none;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;';
            c.innerHTML = `
                <div id="bt-player" style="position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;background:#000"></div>
                <div style="position:absolute;top:0;left:0;right:0;height:120px;background:linear-gradient(to bottom,rgba(0,0,0,.6),transparent);z-index:5;pointer-events:none"></div>
                <div style="position:absolute;bottom:0;left:0;right:0;height:200px;background:linear-gradient(to top,rgba(0,0,0,.7),transparent);z-index:5;pointer-events:none"></div>
                <div id="bt-actions" style="position:absolute;right:14px;bottom:120px;display:flex;flex-direction:column;gap:18px;z-index:10;align-items:center">
                    <div style="text-align:center">
                        <div style="width:48px;height:48px;border-radius:50%;border:2px solid #fff;overflow:hidden;margin:0 auto;background:#333">
                            <img id="bt-avatar" src="" style="width:100%;height:100%;object-fit:cover;display:block">
                        </div>
                        <div id="bt-follow" style="background:#fe2c55;color:#fff;width:22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:bold;margin:-11px auto 0;position:relative;z-index:1;cursor:pointer;box-shadow:0 2px 6px rgba(254,44,85,.4)">+</div>
                    </div>
                    <div class="bt-act" data-a="like" style="text-align:center;cursor:pointer">
                        <div class="bt-icon" style="width:48px;height:48px;background:rgba(22,24,35,.6);backdrop-filter:blur(8px);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 4px;transition:transform .2s">❤️</div>
                        <div class="bt-count" id="bt-likes" style="color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.5)">0</div>
                    </div>
                    <div class="bt-act" data-a="coin" style="text-align:center;cursor:pointer">
                        <div class="bt-icon" style="width:48px;height:48px;background:rgba(22,24,35,.6);backdrop-filter:blur(8px);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 4px;transition:transform .2s">🪙</div>
                        <div class="bt-count" id="bt-coins" style="color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.5)">0</div>
                    </div>
                    <div class="bt-act" data-a="fav" style="text-align:center;cursor:pointer">
                        <div class="bt-icon" style="width:48px;height:48px;background:rgba(22,24,35,.6);backdrop-filter:blur(8px);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 4px;transition:transform .2s">⭐</div>
                        <div class="bt-count" id="bt-favs" style="color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.5)">0</div>
                    </div>
                    <div class="bt-act" data-a="comment" style="text-align:center;cursor:pointer">
                        <div class="bt-icon" style="width:48px;height:48px;background:rgba(22,24,35,.6);backdrop-filter:blur(8px);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 4px;transition:transform .2s">💬</div>
                        <div class="bt-count" id="bt-comments" style="color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.5)">0</div>
                    </div>
                    <div class="bt-act" data-a="share" style="text-align:center;cursor:pointer">
                        <div class="bt-icon" style="width:48px;height:48px;background:rgba(22,24,35,.6);backdrop-filter:blur(8px);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 4px;transition:transform .2s">↗️</div>
                        <div class="bt-count" style="color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.5)">分享</div>
                    </div>
                    <div class="bt-act" data-a="rotate" style="text-align:center;cursor:pointer">
                        <div class="bt-icon" style="width:48px;height:48px;background:rgba(22,24,35,.6);backdrop-filter:blur(8px);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;margin:0 auto 4px;transition:transform .2s">🔄</div>
                        <div class="bt-count" style="color:#fff;font-size:12px;font-weight:600;text-shadow:0 1px 3px rgba(0,0,0,.5)">旋转</div>
                    </div>
                </div>
                <div id="bt-info" style="position:absolute;left:16px;bottom:70px;right:80px;z-index:10;max-width:calc(100% - 100px)">
                    <div id="bt-up" style="color:#fff;font-size:17px;font-weight:700;margin-bottom:8px;text-shadow:0 1px 3px rgba(0,0,0,.6)">
                        <span id="bt-username">@用户名</span>
                    </div>
                    <div id="bt-title" style="color:#fff;font-size:15px;line-height:1.5;margin-bottom:10px;text-shadow:0 1px 3px rgba(0,0,0,.6);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-all">视频标题</div>
                    <div id="bt-rcmd" style="display:flex;align-items:center;gap:6px">
                        <span style="background:rgba(251,114,153,.3);color:#ff85a2;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:500;backdrop-filter:blur(4px)">🎯 推荐理由</span>
                    </div>
                </div>
                <div style="position:absolute;bottom:0;left:0;width:100%;height:2px;background:rgba(255,255,255,.15);z-index:10">
                    <div id="bt-bar" style="height:100%;background:#fb7299;width:0%;transition:width .2s linear;box-shadow:0 0 6px rgba(251,114,153,.6)"></div>
                </div>
                <div id="bt-close" title="退出 (ESC)" style="position:absolute;top:16px;right:16px;width:40px;height:40px;background:rgba(0,0,0,.5);backdrop-filter:blur(8px);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;color:#fff;font-size:20px;z-index:20;transition:all .2s">✕</div>
                <div id="bt-counter" style="position:absolute;top:22px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,.8);font-size:13px;z-index:20;font-weight:500;text-shadow:0 1px 3px rgba(0,0,0,.5)">第 1 / 10 个</div>
                <div id="bt-center" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:30;pointer-events:none;opacity:0;transition:opacity .3s">
                    <div style="background:rgba(0,0,0,.7);color:#fff;padding:16px 28px;border-radius:12px;font-size:16px;backdrop-filter:blur(10px);text-align:center">
                        <div id="bt-cicon" style="font-size:32px;margin-bottom:6px">⏸️</div>
                        <div id="bt-ctext">已暂停</div>
                    </div>
                </div>
                <div id="bt-toast" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);z-index:100;pointer-events:none;opacity:0;transition:opacity .25s">
                    <div style="background:rgba(0,0,0,.75);color:#fff;padding:10px 20px;border-radius:8px;font-size:14px;backdrop-filter:blur(8px);white-space:nowrap">提示</div>
                </div>
                <div style="position:absolute;bottom:12px;left:50%;transform:translateX(-50%);color:rgba(255,255,255,.4);font-size:11px;z-index:10;text-align:center;pointer-events:none;letter-spacing:.5px">
                    W/↑ 上一个 · S/↓ 下一个 · A/← 快退5秒 · D/→ 快进5秒(长按2倍速) · Q 不感兴趣 · E 点赞 · 空格 暂停 · ESC 退出 · Ctrl+Shift+B 开关
                </div>
            `;
            document.body.appendChild(c);
            this.container = c;
            this.playerEl = c.querySelector('#bt-player');

            var self = this;
            c.querySelector('#bt-close').addEventListener('click', function () { self.closeMode(); });

            c.querySelectorAll('.bt-act').forEach(function (b) {
                b.addEventListener('click', function () { self.doAction(b.dataset.a, b); });
                b.addEventListener('mousedown', function () {
                    var i = b.querySelector('.bt-icon');
                    if (i) i.style.transform = 'scale(.85)';
                });
                b.addEventListener('mouseup', function () {
                    var i = b.querySelector('.bt-icon');
                    if (i) i.style.transform = 'scale(1)';
                });
                b.addEventListener('mouseleave', function () {
                    var i = b.querySelector('.bt-icon');
                    if (i) i.style.transform = 'scale(1)';
                });
            });

            c.querySelector('#bt-follow').addEventListener('click', function () {
                self.toast('关注功能开发中');
            });

            Player.init(this.playerEl);
            Player.onEnded = function () { self.next(); };
            Player.onTime = function (c, d) { self.updateBar(c, d); };
        },
        bindWheel() {
            var lock = false;
            var self = this;
            this.container.addEventListener('wheel', function (e) {
                if (!self.open) return;
                e.preventDefault();
                if (lock) return;
                lock = true;
                setTimeout(function () { lock = false; }, 500);
                if (e.deltaY > 0) self.next();
                else self.prev();
            }, { passive: false });
        },
        async openMode() {
            if (this.open) return;
            this.open = true;
            this.container.style.display = 'block';
            document.body.style.overflow = 'hidden';
            var eb = document.getElementById('bili-tiktok-entry');
            if (eb) eb.style.display = 'none';

            if (Queue.list.length === 0) {
                this.toast('正在加载推荐视频...', 2000);
                await Queue.init();
            }
            if (Queue.list.length === 0) {
                this.toast('加载失败，请确认已登录B站', 2000);
                setTimeout(function () { UI.closeMode(); }, 2000);
                return;
            }
            var v = Queue.current();
            if (v) {
                this.updateInfo(v);
                Player.play(v, 'down');
                this.updateCounter();
            }
        },
        closeMode() {
            this.open = false;
            this.container.style.display = 'none';
            document.body.style.overflow = '';
            var eb = document.getElementById('bili-tiktok-entry');
            if (eb) eb.style.display = 'flex';
            if (this.playerEl) this.playerEl.innerHTML = '';
            Player.iframe = null;
            Player.video = null;
        },
        async next() {
            if (!Queue.hasNext() && !Queue.loading) {
                this.toast('加载更多视频中...');
                await Queue.loadMore(10);
            }
            var v = await Queue.next();
            if (v) {
                this.updateInfo(v);
                Player.play(v, 'down');
                this.updateCounter();
                this.showCenter('⬇️', '下一个');
            } else {
                this.toast('没有更多视频了');
            }
        },
        prev() {
            if (!Queue.hasPrev()) {
                this.toast('已经是第一个视频了');
                return;
            }
            var v = Queue.prev();
            if (v) {
                this.updateInfo(v);
                Player.play(v, 'up');
                this.updateCounter();
                this.showCenter('⬆️', '上一个');
            }
        },
        updateInfo(v) {
            var c = this.container;
            c.querySelector('#bt-title').textContent = v.title || '未知标题';
            c.querySelector('#bt-username').textContent = '@' + (v.owner && v.owner.name || '未知UP主');

            var ai = c.querySelector('#bt-avatar');
            if (v.owner && v.owner.face) {
                ai.src = v.owner.face + '@96w_96h.jpg';
                ai.style.display = 'block';
            } else {
                ai.style.display = 'none';
            }

            var s = v.stat || {};
            c.querySelector('#bt-likes').textContent = fmtNum(s.like != null ? s.like : s.dissan);
            c.querySelector('#bt-coins').textContent = fmtNum(s.coin);
            c.querySelector('#bt-favs').textContent = fmtNum(s.favorite);
            c.querySelector('#bt-comments').textContent = fmtNum(s.reply);

            var rc = v.rcmd_reason && v.rcmd_reason.content;
            var rEl = c.querySelector('#bt-rcmd');
            if (rc) {
                rEl.style.display = 'flex';
                rEl.querySelector('span').textContent = '🎯 ' + rc;
            } else {
                rEl.style.display = 'none';
            }

            this.updateActStates(v.bvid);
            var bar = c.querySelector('#bt-bar');
            if (bar) bar.style.width = '0%';
        },
        updateActStates(bv) {
            var c = this.container;
            var li = c.querySelector('[data-a="like"] .bt-icon');
            if (this.liked.has(bv)) {
                li.style.filter = 'none';
                li.style.background = 'rgba(254,44,85,.8)';
            } else {
                li.style.filter = 'grayscale(.3)';
                li.style.background = 'rgba(22,24,35,.6)';
            }
        },
        updateCounter() {
            var el = this.container.querySelector('#bt-counter');
            el.textContent = '第 ' + (Queue.idx + 1) + ' / ' + Queue.list.length + ' 个';
        },
        updateBar(cur, dur) {
            if (!this.open || !dur) return;
            var b = this.container.querySelector('#bt-bar');
            if (b) b.style.width = (cur / dur * 100) + '%';
        },
        async doAction(a, btn) {
            var v = Queue.current();
            if (!v) return;
            switch (a) {
                case 'like': this.doLike(v, btn); break;
                case 'coin': this.doCoin(v, btn); break;
                case 'fav': this.doFav(v); break;
                case 'comment': this.toast('评论功能开发中'); break;
                case 'share': this.doShare(v); break;
                case 'rotate': this.toggleRotate(); break;
            }
        },
        async doLike(v, btn) {
            var liked = this.liked.has(v.bvid);
            var r = await API.like(v.bvid, liked ? 2 : 1);
            if (r.code === 0) {
                if (liked) {
                    this.liked.delete(v.bvid);
                    this.toast('已取消点赞');
                } else {
                    this.liked.add(v.bvid);
                    this.toast('❤️ 点赞成功');
                    this.heartBurst();
                }
                this.updateActStates(v.bvid);
                var s = v.stat || {};
                var cur = s.like != null ? s.like : (s.dissan || 0);
                btn.querySelector('.bt-count').textContent = fmtNum(cur + (liked ? -1 : 1));
            } else {
                this.toast(r.message || '操作失败');
            }
        },
        async doCoin(v, btn) {
            if (this.coined.has(v.bvid)) {
                this.toast('已经投过币了');
                return;
            }
            var r = await API.coin(v.bvid, 1);
            if (r.code === 0) {
                this.coined.add(v.bvid);
                this.toast('🪙 投币成功');
                var s = v.stat || {};
                btn.querySelector('.bt-count').textContent = fmtNum((s.coin || 0) + 1);
            } else {
                this.toast(r.message || '投币失败');
            }
        },
        async doFav(v) {
            if (this.faved.has(v.bvid)) {
                this.toast('已经收藏过了');
                return;
            }
            var r = await API.fav(v.aid);
            if (r.code === 0) {
                this.faved.add(v.bvid);
                this.toast('⭐ 收藏成功');
            } else {
                this.toast(r.message || '收藏失败');
            }
        },
        doShare(v) {
            var url = 'https://www.bilibili.com/video/' + v.bvid;
            if (navigator.clipboard) {
                navigator.clipboard.writeText(url).then(function () {
                    UI.toast('🔗 链接已复制');
                }).catch(function () {
                    UI.toast('复制失败');
                });
            } else {
                this.toast(url);
            }
        },
        toggleRotate() {
            this.rotateDeg = (this.rotateDeg + 90) % 360;
            var p = this.playerEl;
            if (this.rotateDeg === 0) {
                p.style.transform = '';
                p.style.width = '100%';
                p.style.height = '100%';
                p.style.top = '';
                p.style.left = '';
                p.style.marginLeft = '';
                p.style.marginTop = '';
            } else {
                p.style.transform = 'rotate(' + this.rotateDeg + 'deg)';
                p.style.width = '100vh';
                p.style.height = '100vw';
                p.style.position = 'absolute';
                p.style.top = '50%';
                p.style.left = '50%';
                p.style.marginLeft = '-50vh';
                p.style.marginTop = '-50vw';
            }
            this.toast('旋转 ' + this.rotateDeg + '°');
        },
        heartBurst() {
            var h = document.createElement('div');
            h.textContent = '❤️';
            h.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%) scale(0);font-size:80px;z-index:50;pointer-events:none;animation:hb .8s ease-out forwards';
            this.container.appendChild(h);
            setTimeout(function () { h.remove(); }, 800);
            if (!document.getElementById('hb-style')) {
                var s = document.createElement('style');
                s.id = 'hb-style';
                s.textContent = '@keyframes hb{0%{transform:translate(-50%,-50%) scale(0);opacity:1}50%{transform:translate(-50%,-50%) scale(1.5);opacity:1}100%{transform:translate(-50%,-50%) scale(2);opacity:0}}';
                document.head.appendChild(s);
            }
        },
        toast(msg, d) {
            if (!d) d = 1500;
            var t = this.container.querySelector('#bt-toast');
            t.querySelector('div').textContent = msg;
            t.style.opacity = '1';
            clearTimeout(this._tt);
            var self = this;
            this._tt = setTimeout(function () { t.style.opacity = '0'; }, d);
        },
        showCenter(icon, text) {
            var t = this.container.querySelector('#bt-center');
            t.querySelector('#bt-cicon').textContent = icon;
            t.querySelector('#bt-ctext').textContent = text;
            t.style.opacity = '1';
            clearTimeout(this._ct);
            var self = this;
            this._ct = setTimeout(function () { t.style.opacity = '0'; }, 600);
        }
    };

    // ========== 键盘控制 ==========
    const Keys = {
        _fwdPressed: false,
        _longPressTimer: null,
        _isSpeedUp: false,
        _speedUpInterval: null,

        init() {
            var self = this;
            document.addEventListener('keydown', function (e) {
                // 全局快捷键：Ctrl+Shift+B 打开/关闭刷视频模式
                if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'b') {
                    e.preventDefault();
                    if (UI.open) UI.closeMode(); else UI.openMode();
                    return;
                }
                if (!UI.open) return;
                var t = e.target;
                if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable) return;
                var k = e.key.toLowerCase();

                // 快进键特殊处理：支持长按倍速
                if (k === 'd' || k === 'arrowright') {
                    e.preventDefault();
                    if (!self._fwdPressed) {
                        self._fwdPressed = true;
                        self.seekFwd(); // 先快进5秒
                        // 设置长按检测：按住超过400ms进入倍速模式
                        self._longPressTimer = setTimeout(function () {
                            self.startSpeedUp();
                        }, 400);
                    }
                    return;
                }

                switch (k) {
                    case 'w': case 'arrowup':
                        e.preventDefault(); UI.prev(); break;
                    case 's': case 'arrowdown':
                        e.preventDefault(); UI.next(); break;
                    case 'a': case 'arrowleft':
                        e.preventDefault(); self.seekBack(); break;
                    case 'q':
                        e.preventDefault(); self.dislike(); break;
                    case 'e':
                        e.preventDefault(); self.like(); break;
                    case ' ':
                        e.preventDefault(); self.toggle(); break;
                    case 'escape':
                        e.preventDefault(); UI.closeMode(); break;
                    case 'f':
                        e.preventDefault(); UI.toggleRotate(); break;
                    case 't':
                        e.preventDefault(); self.triple(); break;
                }
            });

            // keyup事件：处理长按倍速结束
            document.addEventListener('keyup', function (e) {
                if (!UI.open) return;
                var k = e.key.toLowerCase();
                if (k === 'd' || k === 'arrowright') {
                    self._fwdPressed = false;
                    if (self._longPressTimer) {
                        clearTimeout(self._longPressTimer);
                        self._longPressTimer = null;
                    }
                    if (self._isSpeedUp) {
                        self.stopSpeedUp();
                    }
                }
            });

            // 窗口失焦时也停止倍速
            window.addEventListener('blur', function () {
                if (self._isSpeedUp) self.stopSpeedUp();
                self._fwdPressed = false;
                if (self._longPressTimer) {
                    clearTimeout(self._longPressTimer);
                    self._longPressTimer = null;
                }
            });
        },

        startSpeedUp() {
            this._isSpeedUp = true;
            Player.setRate(2);
            // 持续显示倍速提示
            UI.showCenter('⏩', '2倍速播放中');
            var self = this;
            this._speedUpInterval = setInterval(function () {
                if (self._isSpeedUp) {
                    UI.showCenter('⏩', '2倍速播放中');
                }
            }, 800);
        },

        stopSpeedUp() {
            this._isSpeedUp = false;
            Player.setRate(1);
            if (this._speedUpInterval) {
                clearInterval(this._speedUpInterval);
                this._speedUpInterval = null;
            }
            UI.showCenter('▶️', '恢复正常速度');
        },

        async like() {
            var v = Queue.current();
            if (!v) return;
            var b = UI.container.querySelector('[data-a="like"]');
            await UI.doLike(v, b);
        },
        dislike() {
            Queue.dislike();
            UI.toast('👎 不感兴趣，换下一个');
            setTimeout(function () { UI.next(); }, 400);
        },
        seekFwd() {
            var t = Player.seek(5);
            if (t >= 0) {
                var d = Player.duration();
                UI.showCenter('⏩', '快进 5秒 · ' + this.fmt(t) + '/' + this.fmt(d));
            }
        },
        seekBack() {
            var t = Player.seek(-5);
            if (t >= 0) {
                var d = Player.duration();
                UI.showCenter('⏪', '快退 5秒 · ' + this.fmt(t) + '/' + this.fmt(d));
            }
        },
        fmt(s) {
            s = Math.floor(s);
            var m = Math.floor(s / 60);
            var sec = s % 60;
            return m + ':' + (sec < 10 ? '0' : '') + sec;
        },
        toggle() {
            var s = Player.toggle();
            if (s === 'paused') UI.showCenter('⏸️', '已暂停');
            else if (s === 'playing') UI.showCenter('▶️', '继续播放');
        },
        async triple() {
            var v = Queue.current();
            if (!v) return;
            var r = await API.triple(v.bvid);
            if (r.code === 0) {
                UI.liked.add(v.bvid);
                UI.coined.add(v.bvid);
                UI.faved.add(v.bvid);
                UI.toast('🎉 三连成功！');
                UI.heartBurst();
                UI.updateActStates(v.bvid);
            } else {
                UI.toast(r.message || '三连失败');
            }
        }
    };

    // ========== 启动 ==========
    function start() {
        try {
            UI.init();
            Keys.init();
            setTimeout(function () { wbi.init(); }, 3000);
            console.log('%c🎬 B站抖音式刷视频已加载 (v2.3.0)', 'color:#fb7299;font-size:14px;font-weight:bold');
            console.log('%c按 Ctrl+Shift+B 或点击右下角🎬按钮开始', 'color:#999;font-size:12px');
        } catch (e) {
            console.error('[B站刷视频] 启动失败', e);
        }
    }

    function tryStart() {
        if (document.body) {
            start();
        } else {
            setTimeout(tryStart, 200);
        }
    }

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(tryStart, 500);
    } else {
        document.addEventListener('DOMContentLoaded', function () {
            setTimeout(tryStart, 500);
        });
    }
})();

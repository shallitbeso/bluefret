# BlueFret · 爵士吉他练习室

[打开练习室](https://shallitbeso.github.io/bluefret/) · [开始琶音连接练习](https://shallitbeso.github.io/bluefret/#connect)

在交互指板上练习爵士吉他的和弦、琶音与音阶。点击音符可以试听，播放时指板会跟随节拍高亮。默认显示级数，也可以切换为音名或左手指法。

## 从 C 大调开始

1. 在「基础练习」里选 Cmaj7，先弹和弦，再听分解播放。切换到 Drop 2，对比同一弦组上的四个转位。
2. 在「琶音」里保持根音为 C，依次练习 C、A、G、E、D 五种指型。先找到橙色根音，再沿着蓝色音符上下行。
3. 进入「琶音连接」，以 60 BPM 练习 Dm7、G7、Cmaj7。先听 C 到 B、F 到 E 的半音下行，再逐步加入五音、九音和八分音符。
4. 切到「仅伴奏」，跟着和弦独立演奏。换调后再练一遍。

另有常用和弦进行、十二小节爵士布鲁斯和随机和弦听辨。练习进度、设置和收藏保存在当前浏览器的本地存储里。

## 本地运行

网页使用原生 HTML、CSS、JavaScript 和 Web Audio API，无需安装项目依赖。在仓库根目录执行

```sh
python3 -m http.server 8000 --directory docs
```

访问 [本地练习室](http://localhost:8000/)。使用 Node.js 运行指型、转位和连接练习的自动检查

```sh
node --test tests/music.test.cjs
```

## 发布

GitHub Pages 从 `main` 分支的 `/docs` 目录发布。推送到该分支后，GitHub 会自动更新网页。

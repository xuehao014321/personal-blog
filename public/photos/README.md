# 📸 生日照片替换指南 (Daphne's Photo Album Guide)

你可以非常轻松地将这里的示例照片替换为 **温珈娴 (Daphne)** 的单人美照或合影：

### 1. 照片替换方式：
- 将你的真实照片命名为 `photo1.jpg`、`photo2.jpg` ... `photo8.jpg`（支持 JPG、PNG、WebP）。
- 放入当前文件夹 `blog/public/photos/` 中。

### 2. 文案与标题修改：
打开 `blog/src/3d-demo.js` 搜索 `photoData`，可以自定义每张照片的标题与专属回忆寄语：
```javascript
const photoData = [
  { id: 1, title: '夕阳与晚风', desc: '那天海边的日落与你 · 08.22', src: '/photos/photo1.jpg' },
  { id: 2, title: '眼里有星河', desc: '抓拍到最可爱的笑容 · Daphne', src: '/photos/photo2.jpg' },
  ...
]
```

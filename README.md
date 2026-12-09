# 李宸铭 · 个人主页

线上地址：<https://lcm081216-rgb.github.io/my-website/>

## 两个版本

| 版本 | 地址 | 说明 |
| --- | --- | --- |
| 光之页（当前） | `/` | 亮调、光感、玻璃质感、衬线标题 |
| 经典版（原版） | `/classic/` | 改版前的完整原站，页脚与经典版页内均可互相跳转 |

## 一键回退

- **站内**：页脚右下角「经典版 / CLASSIC」→ `/classic/`
- **把首页整体退回经典版**（撤销改版提交，保留提交历史）：

  ```bash
  git revert 70dfc36
  git push origin main
  ```

- **完整快照**：
  - 标签 `v1-original`：改版前的原始提交
  - 分支 `classic-v1`：改版前的完整分支

## 本地预览

```bash
python -m http.server 8765
# 然后打开 http://127.0.0.1:8765/
```

# jx3-fashion-prices

《剑网3》外观行情扩展的**价格数据仓**。只存公开价格，不含任何个人信息。

- `prices.json`：万宝楼当前在售外观的最低报价（单位：分），由 GitHub Actions 每天自动更新。
- `build-prices.mjs`：抓取脚本（数据来自 jx3qaq 的「外观大全」静态页，一次请求）。
- 扩展每 12 小时拉一次这个文件，按名字覆盖本地库里的现价；拉不到就继续用打包时的数据。

原始地址（扩展用这个）：

```
https://raw.githubusercontent.com/CangShu1019/jx3-fashion-prices/main/prices.json
```

数据格式：

```json
{ "v": 1, "at": "2026-12-04T07:00:00.000Z", "count": 3864, "items": [["红发·煌曜", 12800, null, "发型"]] }
```

`items` 每行 `[名称, 现价最低（分）, 原价（分，可空）, 分类]`。

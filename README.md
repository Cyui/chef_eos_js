# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)


## 批次新增訂單品項

「設定 → 設定菜單品項」可長按每列左側把手約 0.25 秒後上下拖曳排序，電腦也支援滑鼠拖曳；鍵盤可聚焦把手後按空白鍵、上下方向鍵移動，再按空白鍵確認或 Escape 取消。拖曳靠近畫面邊緣時會自動捲動，編輯欄位仍可正常捲動與輸入。調整屬於草稿，按儲存後才寫入資料庫。

排序沿用菜單 `products` 陣列的儲存順序，不新增 `index` 欄位，也不重排未操作的舊資料。沒有額外排序欄位的舊品項沿用既有陣列順序，新品項加在最後；分類內品項與分類首次出現的順序均以調整後的菜單為準。

菜單設定的每個品項可填寫一個「分類名稱（選填）」，例如「肉類」或「海鮮」。分類名稱前後空白在儲存時去除；留空或清空時省略 `group` 欄位，舊資料不需補欄位或搬移。分類屬於菜單資料，不加入訂單快照，也不影響數量合併。

全部品項都未設定分類時維持原本的平面列表；有分類時，新增品項頁依分類顯示可收合區塊，未設定分類的品項放在最後的「未分類」。分類按菜單中第一次出現的順序排列，分類內沿用原品項順序；收合不會清除勾選、數量或規格。

- 訂單編輯頁按「新增品項」進入 `#/edit/products`，一次勾選多個菜單品項；數量預設為 0。
- 有選項的品項可在數量前按「規格」，展開或收合規格與加價設定。收合不會清除選擇；每個品項一次選擇一種規格。
- 按「確定加入」只加入已勾選且數量大於 0 的品項；數量須為整數。
- 數量提供固定顯示的「−／數字／＋」按鈕，手機可直接叫出數字鍵盤，點選數字會自動全選。批次選取最低為 0，已加入訂單的明細最低為 1；移除明細請用刪除按鈕。
- 手機版新增品項列表維持勾選框、品名、規格與數量控制在同一列，使用較小的加減按鈕與數字欄；長品名僅在品名欄內換行，展開規格設定時才顯示額外一列。
- 與既有明細的品項、規格及價格相同時合併數量，不同規格或歷史價格則保留不同列。需要同品項的另一種規格時，可再次進入新增品項頁加入。
- 確定加入、取消或使用瀏覽器上一頁時，保留訂單編輯中的草稿。取消不會加入品項；重新開啟選取頁時重設勾選及數量。
- 加入後仍需在訂單編輯頁儲存才會寫入資料庫。草稿保存在頁面記憶體，重新整理網頁不會保留尚未儲存的變更。

## 專案設定

每個帳號的專案設定存於 `{email}/user_info`，保留文件原有欄位：

```json
{
  "project_selected": "2026y",
  "projects_available": ["2024y", "2026y", "夏季活動"]
}
```

- 專案名稱直接對應資料表名稱，介面顯示 `2025y` 就會使用 `2025y`，新增輸入 `2028` 就建立 `2028`。不自動加上或省略 `y`。
- 專案可使用中文、英文或數字名稱；新增輸入會去除前後空白，名稱需符合 Firestore 集合 ID 限制。
- 已有 `project_selected` 時沿用該專案，不會自動補歷史專案清單。
- `projects_available` 缺少或為空時，設定頁顯示空清單，仍可新增專案。直接修改資料庫後，重新進入專案設定頁會讀取最新清單。
- 未設定 `project_selected` 時，主選單只顯示「設定」與「登出」，設定頁只開放專案設定。登入與讀取清單不會補欄位、建立預設專案或轉換舊欄位；選擇或新增專案後才開放資料操作。
- 訂單路徑為 `{email}/eos_invioces/{project}/{docId}`，菜單路徑為 `{email}/eos_menu/{project}/current`。空專案不建立假訂單。
- 「設定 → 專案設定」可切換或新增專案；新增會加入清單並直接選用，菜單不會從其他專案複製。
- 已有菜單、訂單或登記的專案不會被覆蓋；介面提供「加入並切換」保留已有資料。
- 新增以 transaction 同時更新菜單與設定，並以 merge 保留 `exp_date` 等其他欄位。
- 切換後清空訂單、菜單及編號快取；新專案載入成功前阻擋資料操作。舊專案的請求不會覆蓋目前快取。
- 設定只讀取 `project_selected`／`projects_available`，不讀取或轉換舊年度欄位。既有帳號可自行在資料庫補上新欄位，完整專案名稱保持與既有資料表一致，例如 `2025y`，不需搬移訂單或菜單。
- 設定頁路徑改為 `#/setting/projects`；原本 `#/setting/years` 連結會轉到新頁面。

合併前請以測試帳號驗收：舊欄位尚未手動補入新欄位的登入、未設定專案的登入、空專案清單、完整名稱顯示、既有專案切換、新增中文名稱專案、已有專案的加入，以及資料庫權限拒絕時的錯誤處理。

## 正式版部署

主選單「登出」下方顯示 `版本 v1.0.0 · <commit 短碼>`。版本取自 `package.json`，commit 短碼在建置時寫入，可用來確認目前瀏覽的是哪一次發布。

版號從 `1.0.0` 開始：小修增加末碼（`1.0.1`）、新功能增加中間碼並將末碼歸零（`1.1.0`）、不相容的大改版增加第一碼（`2.0.0`）。後續發布前使用 `npm version patch|minor|major --no-git-tag-version` 選擇一種更新，同步更新 `package.json` 與 lockfile，隨程式一併提交；重新部署相同程式不增加版號。

- 網址： https://cyui.github.io/chef_eos_js/ 。僅保留正式版，原 `/test/` 測試版會在部署時移除。
- 推送至 `main` 後，GitHub Actions 會執行測試、建置及部署；`gh-pages` 分支保存正式版的建置結果。
- 同時有多次正式版發布時，以最新提交為準，取消較舊的部署工作，避免過期工作阻擋新版本。
- 如需重新部署，可在 Actions → **Deploy to GitHub Pages** → **Run workflow** 選擇 `main`，不再提供測試分支輸入。
- 已提交變更且目前位於 `main` 時，可執行 `sh release.sh` 或 `npm run deploy` 推送至 `main`，觸發同一套 Actions 部署流程；腳本不會自動提交變更。

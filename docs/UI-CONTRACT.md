# UI contract — ข้อมูลที่ "ระบบ" ส่งให้ "หน้าตา"

ไฟล์นี้สร้างอัตโนมัติด้วย `node scripts/ui-contract.mjs` จากไฟล์ใน `src/ui/` — อย่าแก้ด้วยมือ

**หลักการ:** หน้าตา (src/ui) ใช้ได้เฉพาะค่าที่ระบบเตรียมให้ผ่าน `renderVals()` ใน `src/app/component.js`
- `{{ ชื่อ }}` = ข้อมูลที่แสดง · `sc-camel-on-click="{{ ชื่อ }}"` = การกระทำ (ฟังก์ชันที่ระบบเตรียมไว้)
- `{{ t.ชื่อ }}` = ข้อความแปลภาษา (ไทย/อังกฤษ/จีน/...) อยู่ใน `S`, `S4` ใน component.js
- `<sc-if value="{{ x }}">` แสดงเมื่อ x เป็นจริง · `<sc-for list="{{ รายการ }}" as="i">` วนรายการ
- ต้องการข้อมูลใหม่ที่ไม่มีในรายการนี้ → ให้ทีมระบบเพิ่มใน `renderVals()` ก่อน


## `src/ui/layout.html`

- **ข้อมูล:** `clockText`, `dir`, `isLineOa`, `notEmbed`
- **การกระทำ:** `goHome`, `goLanding`, `goRoutes`, `goTram`

## `src/ui/parts/app-header.html`

- **ข้อมูล:** `isWechat`, `langName`
- **การกระทำ:** `goSettings`, `toggleLang`
- **ข้อความ (t.):** `settings`, `zooName`

## `src/ui/parts/overlays.html`

- **ข้อมูล:** `captionText`, `customLang`, `deafCaption`, `dir`, `flashOn`, `hasHeard`, `hasToast`, `hasZonePop`, `heard`, `langOpen`, `langs`, `moreLangs`, `toast.body`, `toast.icon`, `toast.title`, `voiceCmds`, `voiceOn`, `voiceSheet`, `voiceStatus`, `xLoading`, `xLoadingText`, `zp.animals`, `zp.badge`, `zp.bg`, `zp.confetti`, `zp.emojiList`, `zp.hasBadge`, `zp.hasStory`, `zp.name`, `zp.stars`, `zp.sub`
- **การกระทำ:** `clearToast`, `closeVoice`, `closeZonePop`, `onCustomLang`, `pickCustomLang`, `startListen`, `toggleLang`, `zp.story`
- **รายการ `langs`** (แต่ละรายการ = `l`): `code`, `name`, `off`, `on`, `pick (กด)`
- **รายการ `moreLangs`** (แต่ละรายการ = `m`): `label`, `off`, `on`, `pick (กด)`
- **รายการ `voiceCmds`** (แต่ละรายการ = `c`): `color`, `delay`, `dur`, `e`, `h`, `label`, `left`, `run (กด)`, `w`
- **รายการ `zp.stars`** (แต่ละรายการ = `s`): `delay`, `dur`, `left`, `size`, `top`
- **รายการ `zp.emojiList`** (แต่ละรายการ = `e`): `delay`, `e`
- **รายการ `zp.animals`** (แต่ละรายการ = `a`): `icon`, `name`, `open (กด)`
- **ข้อความ (t.):** `continue`, `go`, `inThisZone`, `listen`, `moreLangs`, `trySay`, `typeLang`, `voiceMode`, `welcomeZone`

## `src/ui/parts/tabbar.html`

- **ข้อมูล:** `dir`, `showTabbar`, `tabs`
- **รายการ `tabs`** (แต่ละรายการ = `tb`): `active`, `go (กด)`, `icon`, `idle`, `label`

## `src/ui/screens/checkin.html`

- **ข้อมูล:** `apiOn`, `checkinCount`, `checkinList`, `isCheckin`, `manualCode`, `nearby`, `scanBtnLabel`, `scanErr`, `scanHasErr`, `scanOn`, `slotDots`
- **การกระทำ:** `doScan`, `onManualCode`, `setScanVideo`, `submitManualCode`
- **รายการ `slotDots`** (แต่ละรายการ = `d`): `done`, `icon`, `todo`
- **รายการ `checkinList`** (แต่ละรายการ = `c`): `icon`, `name`, `time`
- **รายการ `nearby`** (แต่ละรายการ = `n`): `icon`, `name`, `walk`
- **ข้อความ (t.):** `checkinBtn`, `nearbyPoints`, `notYet`, `rule3`, `scanHint`, `todayCheckin`, `typeCode`

## `src/ui/screens/home.html`

- **ข้อมูล:** `awakeSub`, `checkinSub`, `clockText`, `hasNotice`, `isGuest`, `isHome`, `isLineOa`, `isMember`, `isWechat`, `memberId`, `memberName`, `noCrowdData`, `notEmbed`, `notWechat`, `noticeText`, `points`, `rewardHint`, `storyStrip`, `topCrowd`, `tramSub`, `upcoming`, `visitDots`, `visitText`
- **การกระทำ:** `goCheckin`, `goMap`, `goRoutes`, `goShows`, `goTram`, `loginGoogle`, `loginLine`, `loginWechat`, `setQr`
- **รายการ `visitDots`** (แต่ละรายการ = `d`): `done`, `label`, `todo`
- **รายการ `upcoming`** (แต่ละรายการ = `s`): `countdown`, `icon`, `name`, `open (กด)`, `place`, `time`
- **รายการ `topCrowd`** (แต่ละรายการ = `p`): `crowdLabel`, `high`, `icon`, `low`, `mid`, `name`, `zoneLabel`
- **ข้อความ (t.):** `crowdNoneAll`, `crowdNow`, `guestSub`, `guestTitle`, `lineOneTap`, `live`, `member`, `memberQr`, `memberQrSub`, `nextShow`, `noticeTitle`, `openMap`, `points`, `qAwake`, `qCheckin`, `qRoutes`, `qRoutesSub`, `qTram`, `storyHome`, `updatedAt`, `visitProgress`, `wechatLogin`

## `src/ui/screens/landing.html`

- **ข้อมูล:** `apiOn`, `consentAria`, `consentBoxBgLanding`, `consentTick`, `isLanding`, `isLineOa`, `isWechat`, `notWechat`
- **การกระทำ:** `goGuestMap`, `goOtp`, `loginGoogle`, `loginLine`, `loginWechat`, `toggleConsent`
- **ข้อความ (t.):** `consentText`, `f1s`, `f1t`, `f2s`, `f2t`, `f3s`, `f3t`, `guestMap`, `guestNote`, `landingSub`, `lineOneTap`, `loginPhone`, `orLogin`, `privacyLink`, `scanOk`, `wechatLogin`, `welcome`

## `src/ui/screens/map.html`

- **ข้อมูล:** `cntHigh`, `cntLow`, `cntMid`, `hasNavNext`, `hasSelection`, `isMap`, `navActive`, `navDestIcon`, `navDestName`, `navEta`, `navEtaClock`, `navNextText`, `navNowIcon`, `navNowText`, `navPreview`, `navRemainDist`, `navRemainMin`, `navRoutesView`, `navStepsView`, `navYouLabel`, `noSelection`, `sel.awakeLabel`, `sel.crowdLabel`, `sel.hasStory`, `sel.high`, `sel.icon`, `sel.low`, `sel.mid`, `sel.name`, `sel.noCrowd`, `sel.storyLabel`, `sel.tip`, `sel.walk`, `sel.zoneLabel`, `showChips`, `svcChips`, `zoneChips`
- **การกระทำ:** `clearSel`, `endNav`, `goCheckin`, `goShows`, `goTram`, `navToSel`, `navToilet`, `recenter`, `sel.openStory`, `setMapEl`, `startNav`, `useMyLoc`
- **รายการ `zoneChips`** (แต่ละรายการ = `z`): `color`, `label`, `off`, `on`, `toggle (กด)`
- **รายการ `svcChips`** (แต่ละรายการ = `v`): `icon`, `label`, `off`, `on`, `toggle (กด)`
- **รายการ `navRoutesView`** (แต่ละรายการ = `r`): `distLabel`, `icon`, `label`, `note`, `off`, `on`, `pick (กด)`, `time`
- **รายการ `navStepsView`** (แต่ละรายการ = `s`): `icon`, `text`
- **ข้อความ (t.):** `cHigh`, `cLow`, `cMid`, `checkinHere`, `chooseRoute`, `density`, `endNav`, `liveEvery`, `navApprox`, `navigate`, `nearestToilet`, `schedule`, `startNav`, `steps`, `tapPin`, `yourLoc`

## `src/ui/screens/otp-login.html`

- **ข้อมูล:** `consentAria`, `consentBoxBg`, `consentTick`, `isOtp`, `otpApiCode`, `otpApiPhone`, `otpBtnOpacity`, `otpCells`, `otpCode`, `otpDemoMode`, `otpDevText`, `otpErr`, `otpHasDev`, `otpHasErr`, `otpPhoneStep`, `otpSendLabel`, `otpSentText`, `phone`
- **การกระทำ:** `goLanding`, `loginPhoneDone`, `onOtpCode`, `onPhone`, `otpBack`, `sendOtp`, `toggleConsent`, `verifyOtp`
- **รายการ `otpCells`** (แต่ละรายการ = `c`): `v`
- **ข้อความ (t.):** `changeNumber`, `codeLabel`, `confirm`, `consentText`, `otpDemo`, `otpSub`, `otpTitle`, `phoneLabel`, `privacyLink`

## `src/ui/screens/rewards.html`

- **ข้อมูล:** `coupons`, `hasMyCoupons`, `hasOpenCoupon`, `howSteps`, `isRewards`, `myCoupons`, `openCoupon.code`, `openCoupon.icon`, `openCoupon.meta`, `openCoupon.name`, `points`, `rewardHint`
- **การกระทำ:** `closeCoupon`, `setCouponQr`
- **รายการ `myCoupons`** (แต่ละรายการ = `m`): `code`, `icon`, `name`, `opacity`, `open (กด)`, `state`
- **รายการ `coupons`** (แต่ละรายการ = `c`): `cond`, `costLabel`, `icon`, `lockLabel`, `locked`, `name`, `off`, `ready`, `redeem (กด)`
- **รายการ `howSteps`** (แต่ละรายการ = `h`): `n`, `text`
- **ข้อความ (t.):** `close`, `couponTitle`, `howTitle`, `myCoupons`, `myPoints`, `points`, `redeem`, `showStaff`

## `src/ui/screens/routes.html`

- **ข้อมูล:** `hasPlanShow`, `isRoutes`, `planBackLabel`, `planEndTime`, `planNoGeo`, `planOk`, `planRows`, `planShow`, `planTight`, `planUsed`, `planWalked`, `routes`, `startLabel`, `timeChips`, `whoChips`
- **การกระทำ:** `goHome`, `openPlanMap`
- **รายการ `timeChips`** (แต่ละรายการ = `c`): `label`, `off`, `on`, `pick (กด)`
- **รายการ `whoChips`** (แต่ละรายการ = `w`): `icon`, `label`, `off`, `on`, `pick (กด)`
- **รายการ `routes`** (แต่ละรายการ = `r`): `awakeLabel`, `clock`, `crowdLabel`, `dwellLabel`, `high`, `icon`, `isStop`, `isWalk`, `low`, `meta`, `mid`, `name`, `noCrowd`, `start (กด)`, `stops`, `text`, `why`
- **รายการ `r.stops`** (แต่ละรายการ = `st`): `label`
- **ข้อความ (t.):** `planDist`, `planEnd`, `planNoGeo`, `planOnMap`, `planResult`, `planShowTip`, `planSub`, `planTight`, `planTime`, `planTitle`, `planTotal`, `planWho`, `presetTitle`, `routesSub`, `routesTitle`, `useRoute`

## `src/ui/screens/settings.html`

- **ข้อมูล:** `accountLine`, `apiOn`, `dataItems`, `dataOff`, `dataOn`, `hasUser`, `isSettings`, `langName`, `noUser`, `settingsRows`
- **การกระทำ:** `deleteAccount`, `goHome`, `goLanding`, `logout`, `toggleData`, `toggleLang`
- **รายการ `settingsRows`** (แต่ละรายการ = `r`): `icon`, `label`, `off`, `on`, `sub`, `toggle (กด)`
- **รายการ `dataItems`** (แต่ละรายการ = `d`): `label`
- **ข้อความ (t.):** `accountTitle`, `dataSub`, `dataTitle`, `deleteAccount`, `guestNote`, `moreLangs`, `privacyLink`, `settings`, `signIn`, `signOut`

## `src/ui/screens/shows.html`

- **ข้อมูล:** `animals`, `dayTypeLabel`, `isShows`, `schedule`, `showTabA`, `showTabAoff`, `showTabB`, `showTabBoff`, `todayLabel`
- **การกระทำ:** `setShowTabA`, `setShowTabB`
- **รายการ `schedule`** (แต่ละรายการ = `s`): `hasNote`, `icon`, `name`, `note`, `place`, `slots`
- **รายการ `s.slots`** (แต่ละรายการ = `r`): `later`, `next`, `past`, `status`, `time`
- **รายการ `animals`** (แต่ละรายการ = `a`): `awake`, `awakeLabel`, `best`, `icon`, `inside`, `name`, `napping`, `noAwake`
- **ข้อความ (t.):** `awakeSubtitle`, `awakeTitle`, `moreShows`, `tabAwake`, `tabSchedule`

## `src/ui/screens/story.html`

- **ข้อมูล:** `isStory`, `storyIcon`, `storyInput`, `storyLoading`, `storyMsgsView`, `storyName`, `storyPlace`, `storyQs`
- **การกระทำ:** `onStoryInput`, `sendStory`, `speakStory`, `storyBack`
- **รายการ `storyMsgsView`** (แต่ละรายการ = `m`): `a`, `me`, `text`
- **รายการ `storyQs`** (แต่ละรายการ = `q`): `ask (กด)`, `label`
- **ข้อความ (t.):** `askMe`, `readAloud`, `storyMode`, `storyNote`, `thinking`

## `src/ui/screens/tram-driver.html`

- **ข้อมูล:** `drvDot`, `drvErr`, `drvHasErr`, `drvIdle`, `drvInfo`, `drvRunning`, `drvStatus`, `drvToken`, `drvWhere`, `drvWhereLabel`, `isDriver`
- **การกระทำ:** `drvStart`, `drvStop`, `goHome`, `onDrvToken`

## `src/ui/screens/tram.html`

- **ข้อมูล:** `isTram`, `tramEta`, `tramFootNote`, `tramFromStop`, `tramHasData`, `tramHeadLabel`, `tramNextStop`, `tramNoData`, `tramNote`, `tramPct`, `tramShowEta`, `tramStops`, `tramToStop`
- **การกระทำ:** `goHome`
- **รายการ `tramStops`** (แต่ละรายการ = `s`): `current`, `eta`, `name`, `notLast`, `other`
- **ข้อความ (t.):** `minutes`, `tramEvery`, `tramHere`, `tramRoute`, `tramTitle`

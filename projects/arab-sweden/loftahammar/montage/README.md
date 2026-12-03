# مونتاج Loftahammar (Remotion)
الكود فقط. الوسائط (المقاطع، الصوت، الموسيقى) لا تُحفظ في المستودع.

## الإعداد
1. `npx create-video@latest --yes --blank --no-tailwind loftahammar`
2. `npm i @fontsource/cairo @fontsource/inter @fontsource/lalezar @fontsource/reem-kufi @fontsource/el-messiri @fontsource/changa @fontsource/tajawal`
3. انسخ `src/` هنا فوق `src/` في المشروع.
4. ضع في `public/`: `s1.mp4 … s8.mp4` و`s2b.mp4` و`s6a.mp4` و`s6b.mp4` و`voice.wav` و`arch7.jpg` (الصورة 05 بحجم 960).
5. حركة بطيئة ناعمة للمقاطع الأقصر من المشهد: `./smooth.sh s1 13.76` (الأهداف في `SHOTS`).
6. الموسيقى: `python3 make_music.py public/music.wav 101.2` (مولّدة بالكود، بلا ترخيص خارجي).
7. التصدير: `npx remotion render Loftahammar out/Loftahammar_montage.mp4 --concurrency=2 --crf=18`
   والغلاف: `npx remotion still Cover out/cover.png`

## التوقيت
حدود المشاهد من `silencedetect` على `voice.wav` (100.5 ث): 13.36، 27.03، 39.54، 52.46، 64.2، 76.96، 89.86.

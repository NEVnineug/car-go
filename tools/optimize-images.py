"""Convert original CarGo photos into optimized WebP assets.
Usage: python3 tools/optimize-images.py <source_dir> <out_dir>
Source file names follow the original WordPress uploads path (YYYY_MM_name.ext)."""
import sys, os
from PIL import Image, ImageOps

SRC, OUT = sys.argv[1], sys.argv[2]

def load(name):
    im = Image.open(os.path.join(SRC, name))
    im = ImageOps.exif_transpose(im)
    if im.mode in ('P', 'LA', 'RGBA'):
        im = im.convert('RGBA')
        bg = Image.new('RGBA', im.size, (24, 35, 53, 255))
        bg.alpha_composite(im)
        im = bg
    return im.convert('RGB')

def crop_ratio(im, ratio, focus_y=0.5):
    w, h = im.size
    if w / h > ratio:  # too wide
        nw = int(h * ratio); x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = int(w / ratio); y = int((h - nh) * focus_y)
    return im.crop((0, y, w, y + nh))

def save(im, out, width, q=74):
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    path = os.path.join(OUT, out + '.webp')
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=6)
    return path

JOBS = []
def job(src, out, ratio=None, widths=(800,), focus=0.5, q=74):
    JOBS.append((src, out, ratio, widths, focus, q))

# People: portraits 4:5, face is in the upper part
people = {
 'gorna-anastasia':'2026_11_gorna.anastasia.1.png','zhukovskyi-taras':'2026_10_zhykovskiy.taras1_.png',
 'petryk-khrystyna':'2026_09_petryk.khrystyna1.png','homziak-pavlo':'2026_09_homziak.pavlo1_.jpg',
 'vrublevskyi-illia':'2026_09_vrublevskiy.illia1_.png','oliinyk-bohdan':'2026_05_oliynyk.bogdan1.jpg',
 'hlushchenko-oksana':'2026_05_glushchenko.oksana1-scaled.jpg','hrydinskyi-vasyl':'2026_05_hridinskiy.vasyl1_.jpg',
 'horonyi-serhii':'2026_05_horonyy.sergio1-1.jpg','muzyka-volodymyr':'2026_05_muzyka.volodia1.jpg',
 'khomenko-oleksandra':'2025_11_khomenko.oleksandra1-1.jpg','artym-nazarii':'2025_11_artym.nazar1_.jpg',
 'porada-ihor':'2025_11_porada.igor1_.jpg','rudyi-volodymyr':'2025_11_rudiy.volodia1.jpg',
 'cherchyk-maksym':'2025_11_cherchik.maksym1.jpg','lesiuk-stepan':'2025_11_lesiuk.stepan1.jpg',
 'smeiko-andrii':'2025_11_smeiko.andriy1.jpg','lebedevych-dmytro':'2025_11_lebedevych.dmytro1.jpg',
 'rozenberh-dmytro':'2025_11_rosenberg.dmytro1.jpg','herska-orysia':'2025_11_herska.orysia1.jpg',
 'hryvniak-vitalii':'2025_11_hryvniak.vitaliy1.jpg','danylova-sofiia':'2025_11_danylova.sofia1_.jpg',
 'kosolovych-rostyslav':'2025_11_kosolovich.rostyslav1.jpg','tkachenko-vladyslav':'2025_11_tkachenko.vladyslav1-scaled.jpg',
 'pukalo-olha':'2025_11_pukalo.olya1_.jpg','danylov-volodymyr':'2025_11_danylov.volodia1.jpg',
 'dziuba-anton':'2023_12_dzuba.anton1_.jpg','mandziak-vitalii':'2025_11_mandzyak.vitaliy1-scaled.jpg',
 'ivanov-dmytro':'2025_11_ivanov.dmitro1.jpg','pintokha-yaroslav':'2025_11_pintokha.yaroslav1-scaled.jpg',
 'chaplyk-volodymyr':'2024_11_chapluk.volodymyr1.jpg',
 'kuliievych-roman':'2025_11_kulievych.roman_.jpg','polianych-tetiana':'2023_12_polyanych.tatiana1.jpg',
 'drebot-roksolana':'2023_12_drebot.roksolana1.jpg','protsiv-volodymyr':'2023_12_prociv.volodymyr1.jpg',
}
for k, v in people.items(): job(v, 'people/' + k, 4/5, (440,), 0.15, 72)

cars = {
 'toyota-corolla-gray':'2025_11_toyota.corolla.gray1_-scaled.jpg','toyota-corolla-gray-2':'2025_11_toyota.corolla.gray2_-scaled.jpg',
 'toyota-corolla-black':'2025_11_toyota.corolla.black1_-scaled.jpg','toyota-corolla-black-2':'2025_11_toyota.corolla.black2_.jpg',
 'toyota-corolla-white':'2025_11_toyota.corolla.white1_-scaled.jpg','toyota-corolla-white-2':'2025_11_toyota.corolla.white2_-scaled.jpg',
 'toyota-corolla-lpg':'2025_07_toyota-corolla-scaled.jpg','toyota-corolla-4':'2026_05_img_6223.jpg','toyota-corolla-5':'2026_05_img_6221.jpg',
 'bmw-118d':'2025_11_bmw1.jpg','bmw-118d-2':'2025_11_bmw2.jpg',
 'peugeot-508':'2025_11_peugeot508.1-scaled.jpg','peugeot-508-2':'2025_11_peugeot508.2-scaled.jpg',
 'vw-tiguan':'2025_07_volkswagen-tiguan-1-scaled.jpg',
 'peugeot-308-mt':'2024_05_peugeot-308-mkp-3-scaled.jpg','peugeot-308-mt-2':'2024_05_peugeot-308-mkp-1-scaled.jpg',
 'peugeot-308-at':'2024_05_peugeot-308-akp-1-scaled.jpg','peugeot-308-at-2':'2024_05_peugeot-308-akp-2-scaled.jpg',
 'peugeot-208':'2024_05_peugeot-208-1-scaled.jpg','peugeot-208-2':'2024_05_peugeot-208-2-scaled.jpg',
 'vw-beetle':'2024_11_vw-beetle-scaled.jpeg','vw-beetle-2':'2024_11_vw-beetle2-scaled.jpeg',
 'toyota-camry':'2024_11_img_2460-scaled.jpeg','toyota-camry-2':'2024_11_img_2461-scaled.jpeg',
 'lincoln-mkz':'2026_11_6030d1ef-e7b5-4441-827d-d41b18c42567.png',
 'tesla-model-3':'2025_01_tesla2.jpg','tesla-model-3-2':'2025_01_tesla1.jpg','tesla-model-3-b':'2026_05_img_6189.jpg',
 'vw-polo':'2024_11_vw-polo2-scaled.jpeg','vw-polo-2':'2024_11_vw-polo-scaled.jpeg',
 'kia-cerato':'2024_11_kia-cerato-scaled.jpeg',
 'renault-clio':'2024_11_renault-clio-scaled.jpeg','renault-clio-2':'2024_11_renault-clio2-scaled.jpeg',
 'kia-rio-at':'2024_11_kia-rio-scaled.jpeg',
 'hyundai-sonata':'2024_11_hyundai-sonata-scaled.jpeg','hyundai-sonata-2':'2024_11_hyundai-sonata2-scaled.jpeg',
 'kia-rio-mt':'2025_02_img_4050-scaled.jpg','kia-rio-mt-2':'2025_02_img_4063-scaled.jpg',
 'peugeot-308-petrol':'2025_07_peugeot-308-scaled.jpg',
 'ford-fiesta':'2024_11_ford-fiesta.jpeg','ford-fiesta-2':'2024_11_ford-fiesta2-scaled.jpeg',
 'toyota-avensis':'2026_05_img_6219.jpg','ford-mondeo':'2025_07_ford-mondeo1-scaled.jpg',
 'chery-tiggo':'2026_04_photo_2026-04-01_12-19-40.jpg',
}
for k, v in cars.items(): job(v, 'cars/' + k, 10/7, (720,), 0.5, 70)

branches = {
 'lviv-sakharova':'2024_09_cargo-lviv.jpg','zhovkva':'2024_09_cargo-zhovkva-1.jpg','sheptytskyi':'2024_09_cargo-chervonograd.jpg',
 'drohobych':'2024_09_cargo-drohobych.jpg','stryi':'2024_09_cargo-stryi.jpg','lviv-perfetskoho':'2024_10_cargo-perfetskogo-1.jpg',
 'pustomyty':'2025_05_pustomyty.jpg','sambir':'2025_05_sambir.jpg','novoiavorivsk':'2025_08_novoyavorovsk1.jpg',
}
for k, v in branches.items(): job(v, 'branches/' + k, 4/3, (560,), 0.5, 70)

photos = {
 'team-instructors':('2024_05_img_1581-scaled.jpg', 3/2), 'fleet-lineup':('2024_11_img_1340-scaled.jpg', 3/2),
 'practice-lot':('2024_05_img_1503-scaled.jpg', 3/2), 'instructor-in-car':('2024_05_img_1525-scaled.jpg', 3/2),
 'student-driving':('2024_06_img_1642-scaled.jpg', 3/2), 'team-lecturers':('2024_01_rectangle-1219-min.jpg', 3/2),
 'team-instructors-2':('2024_01_rectangle-1220-min.jpg', 3/2), 'fleet-cars':('2024_01_auto-min.jpg', 3/2),
 'gift-certificates':('2026_04_img_3415-scaled.jpg', 1), 'blog-age':('2024_05_img_0237-scaled.jpeg', 16/9),
 'lecture-room':('2024_01_rear-view-businesswoman-asking-question-seminar-board-room-min.jpg', 3/2),
 'instructor-lesson':('2024_05_instr_2.jpg', 3/2), 'instructor-lesson-2':('2024_05_instr_1.jpg', 3/2),
 'car-fleet-2':('2024_01_avtop-min.jpg', 3/2), 'practical-car':('2024_01_1218-min.jpg', 3/2),
}
for k, (v, r) in photos.items(): job(v, 'photos/' + k, r, (1400, 720), 0.45, 72)

blog = {
 'shtraf':'2025_07_shtraf-za-vodinnya-bez-prav.jpg','kpp':'2024_09_kpp-blog.jpg','kategorii':'2024_09_blog-prava.jpg',
 'yak-zdaty':'2024_01_docs.jpg','vik':'2024_05_img_0237-scaled.jpeg',
}
for k, v in blog.items(): job(v, 'blog/' + k, 16/9, (1200, 640), 0.5, 72)

certs = {'cert-theory':'2024_01_image_blue.jpg','cert-5':'2024_01_image_bronze-min.png','cert-10':'2024_01_image_silver.jpg','cert-full':'2024_01_image_gold2-min.png'}
for k, v in certs.items(): job(v, 'certs/' + k, None, (520,), 0.5, 80)

total = 0
for src, out, ratio, widths, focus, q in JOBS:
    im = load(src)
    if ratio: im = crop_ratio(im, ratio, focus)
    for i, w in enumerate(widths):
        name = out if i == 0 else f'{out}-{w}'
        p = save(im, name, w, q); total += os.path.getsize(p)
print(len(JOBS), 'jobs,', total // 1024, 'KB total')

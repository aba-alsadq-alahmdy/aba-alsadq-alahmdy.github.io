# -*- coding: utf-8 -*-
# Builds library.html from the book list below. Run from the repo root.
import re, html, os
A='https://archive.org/details/'
D='https://archive.org/download/'
NYU='https://mc.dlib.nyu.edu/files/books/'
PD='في الملك العام'
GROUPS=[
('astrology','الفلك الأسترولوجي','astrology.html'),
('alchemy','الخيمياء والصنعة','alchemy.html'),
('energy','الطاقة','energy.html'),
('frequencies','الترددات والموسيقى','frequencies.html'),
('dowsing','الاستشعار والبندول','dowsing.html'),
('geomancy','علم الرمل','geomancy.html'),
('huruf','علم الحروف وحساب الجمل','huruf.html'),
]
# kind: full = previews + read + download; read = text card with read link; link = link only (rights or modern)
B=[
dict(g='astrology',id='abumashar-book',kind='link',title='«أبو معشر الفلكي الكبير» (الكتاب المنسوب إلى أبي معشر)',author='منسوب إلى أبي معشر البلخي',year='مصر، نحو 1910م (تقدير فهرسة ACO)',
 blurb='طبعة شعبية مصرية. عليها بنينا حاسبات الموقع ودورته: قواعد الحساب كما هي مطبوعة، دون حكم منا على صحتها.',
 lic='رابط فقط هنا. يعرضه مشروع المجموعات العربية على الإنترنت (ACO). وللموقع قارئ خاص بصفحاته المصورة في صفحة الكتاب المنسوب إلى أبي معشر، بالإسناد والتحفظ المذكورين هناك.',read='https://aco.dlib.nyu.edu/book/princeton_aco000600/1',src='المجموعات العربية على الإنترنت (ACO)، نسخة مكتبة جامعة برينستون',
 cites=['abumashar.html','abumashar-course.html','abumashar-calc.html','huruf.html']),
dict(g='astrology',id='albu',kind='read',title='المدخل الكبير إلى علم أحكام النجوم (أبو معشر)، النص العربي',author='أبو معشر البلخي (ت. 272هـ / 886م)',year='نص رقمي حديث',
 blurb='النص العربي الرقمي للمدخل الكبير في مدونة العربية اللاتينية بجامعة فورتسبورغ. قرأنا منه مقدمة الجزء الأول.',
 lic='الرخصة: CC BY-SA. النص من «Arabic-Latin Corpus»، جامعة فورتسبورغ. نذكر المصدر كما تشترط الرخصة.',read='https://www.arabic-latin-corpus.philosophie.uni-wuerzburg.de/text/Albu_Intro_ar.index.xhtml',src='Arabic-Latin Corpus، جامعة فورتسبورغ',
 cites=['abumashar.html','astrology.html','lesson-7.html']),
dict(g='astrology',id='alcab',kind='read',title='المدخل إلى صناعة أحكام النجوم (القبيصي)، النص العربي',author='القبيصي (ت. 356هـ / 967م)',year='نص رقمي حديث',
 blurb='النص العربي الرقمي في مدونة فورتسبورغ. عليه اعتمدت دروس الفلك (البيوت والكواكب والأوضاع).',
 lic='الرخصة: CC BY-SA. النص من «Arabic-Latin Corpus»، جامعة فورتسبورغ.',read='https://www.arabic-latin-corpus.philosophie.uni-wuerzburg.de/text/Alcab_Intro_ar.index.xhtml',src='Arabic-Latin Corpus، جامعة فورتسبورغ',
 cites=['lesson-1.html','lesson-5.html','lesson-6.html','lesson-7.html']),
dict(g='astrology',id='tafhim',kind='link',title='كتاب التفهيم لأوائل صناعة التنجيم (البيروني)، ترجمة إنجليزية',author='أبو الريحان البيروني (ت. بعد 440هـ)',year='1934 بحسب النسخة الممسوحة',
 blurb='ترجمة إنجليزية مصوّرة (نشرة R. Ramsay Wright، لندن 1934، بحسب صفحة العنوان في النسخة الممسوحة، وفيها أنها مصوّرة عن مخطوطة المتحف البريطاني Or. 8349). ذُكر الكتاب في صفحة الفلك.',
 lic='رابط فقط: لا معاينات ولا تحميل لأن حقوق هذه النشرة غير محسومة لدينا.',read=A+'20200926_20200926_1938',src='archive.org',cites=['astrology.html']),
dict(g='astrology',id='haly',kind='full',title='أحكام النجوم لعلي بن أبي الرجال («هالي»)، الترجمة اللاتينية (Albohazen Haly)',author='علي بن أبي الرجال الشيباني، نشرة Antonius Stupa',year='بازل، 1551م',
 blurb='الترجمة اللاتينية لموسوعة ابن أبي الرجال في أحكام النجوم، في ثمانية أجزاء مع فهرس للفصول.',lic='طبعة 1551: '+PD+' (علامة الملك العام على archive.org).',
 read=A+'bub_gb__CPaB4xWmA8C',dl=D+'bub_gb__CPaB4xWmA8C/bub_gb__CPaB4xWmA8C.pdf',src='archive.org',cites=[],note=True),
dict(g='astrology',id='albubather',kind='full',title='كتاب المواليد لأبي بكر ابن الخصيب مع «مئة قضية» المنسوبة إلى هرمس (Albubather, Centiloquium)',author='ابن الخصيب (أبو بكر)، و«مئة قضية» منسوبة إلى هرمس',year='1501م',
 blurb='مجلد لاتيني من عصر النهضة يجمع كتاب المواليد و«مئة قضية».',lic='طبعة 1501: قديمة جدًا وفي الملك العام. نسخة مكتبة ويلكم على archive.org.',
 read=A+'hin-wel-all-00000234-001',dl=D+'hin-wel-all-00000234-001/hin-wel-all-00000234-001.pdf',src='archive.org (مجموعة ويلكم)',cites=[],note=True),
dict(g='astrology',id='tetrabiblos',kind='full',title='الرباعية (Tetrabiblos) لبطلميوس، ترجمة آشمند الإنجليزية',author='بطلميوس الإسكندري، ترجمة J. M. Ashmand',year='لندن، 1822م',
 blurb='ترجمة إنجليزية للمقالات الأربع في أحكام النجوم، بمقدمة وهوامش وملحق.',lic='طبعة 1822: '+PD+'.',
 read=A+'ptolemystetrabi01procgoog',dl=D+'ptolemystetrabi01procgoog/ptolemystetrabi01procgoog.pdf',src='archive.org (نسخة مكتبة ستانفورد، مسح Google)',cites=['tool.html','lesson-6.html']),
dict(g='astrology',id='introductorium',kind='full',title='المدخل الكبير لأبي معشر، الترجمة اللاتينية (Introductorium in astronomiam)',author='أبو معشر البلخي، ترجمة هرمان الكارنثي',year='أوغسبورغ، 1489م',
 blurb='طبعة مبكرة مطبوعة للترجمة اللاتينية للمدخل الكبير.',lic='طبعة 1489: قديمة جدًا وفي الملك العام.',
 read=A+'ita-bnc-in1-00001014-001',dl=D+'ita-bnc-in1-00001014-001/ita-bnc-in1-00001014-001.pdf',src='archive.org (المكتبة الوطنية المركزية)',cites=[],note=True),
dict(g='astrology',id='valens',kind='full',title='المنتخبات (Anthologiarum libri) لفيتيوس فالنس، نشرة كرول',author='Vettius Valens، نشرة Wilhelm Kroll',year='برلين، 1908م',
 blurb='النص اليوناني لكتاب المواليد، بمقدمة لاتينية.',lic='طبعة 1908: '+PD+' (علامة الملك العام على archive.org).',
 read=A+'bub_gb_OQ_gAAAAMAAJ',dl=D+'bub_gb_OQ_gAAAAMAAJ/bub_gb_OQ_gAAAAMAAJ.pdf',src='archive.org',cites=[],note=True),
dict(g='astrology',id='cardano',kind='full',title='شرح كاردانو على الرباعية لبطلميوس (In Cl. Ptolemaei de astrorum iudiciis)',author='Hieronymus Cardanus',year='بازل، 1578م',
 blurb='شرح كاردانو على نص بطلميوس، ومعه كتبه الأخرى وحواشي داسيبوديوس.',lic='طبعة 1578: '+PD+' (علامة الملك العام على archive.org).',
 read=A+'bub_gb_ex9DAAAAcAAJ',dl=D+'bub_gb_ex9DAAAAcAAJ/bub_gb_ex9DAAAAcAAJ.pdf',src='archive.org',cites=[],note=True),
dict(g='astrology',id='lilly',kind='full',title='Christian Astrology (ويليام ليلي)',author='William Lilly',year='لندن، 1647م',
 blurb='كتاب إنجليزي في ثلاثة كتب: تمهيد الصناعة، وحل الأسئلة، وأحكام المواليد.',lic='طبعة 1647: قديمة جدًا وفي الملك العام. نسخة مكتبة ويلكم على archive.org.',
 read=A+'b30338724',dl=D+'b30338724/b30338724.pdf',src='archive.org (مجموعة ويلكم)',cites=['about.html','tool.html','lesson-5.html']),
dict(g='alchemy',id='fihrist',kind='full',title='كتاب الفهرست (ابن النديم)',author='ابن النديم (ت. نحو 380هـ)، نشرة غوستاف فلوغل',year='لايبزغ، 1871م',
 blurb='النص العربي لنشرة فلوغل. اقتبسنا منه ج١ ص٣٥١، قول الرازي في علم الصنعة (افتتاح المقالة العاشرة).',lic='نشرة 1871: '+PD+'.',
 read=A+'kitabalfihrist00ibna',dl=D+'kitabalfihrist00ibna/kitabalfihrist00ibna.pdf',src='archive.org',cites=['alchemy.html']),
dict(g='alchemy',id='simawi',kind='full',title='كتاب المكتسب في زراعة الذهب (السيماوي)، تحقيق هولميارد',author='أبو القاسم العراقي السيماوي، نشرة E. J. Holmyard',year='باريس، 1923م',
 blurb='«العلم المكتسب في زراعة الذهب»: كتاب في الصنعة من كتب ما بعد جابر، بنصه العربي مع ترجمة ومقدمة إنجليزية. ذكرناه في صفحة الخيمياء.',lic='علامة «الملك العام» (Public Domain Mark) على archive.org.',
 read=A+'SimawiMuktasabHolmyard1923',dl=D+'SimawiMuktasabHolmyard1923/mdp-39015030740024-1664909787.pdf',src='archive.org (نسخة HathiTrust)',cites=['alchemy.html']),
dict(g='alchemy',id='razi',kind='link',title='كتاب الأسرار وسر الأسرار (الرازي)، نشرة دانش‌پژوه',author='أبو بكر الرازي، تحقيق محمد تقي دانش‌پژوه',year='طهران، 1343هـ.ش / 1964م',
 blurb='طبعة محققة حديثة. قرأنا منها افتتاحية النص العربي فقط.',lic='رابط فقط: الطبعة حديثة (1964) وقد تكون محمية، فلا نعرض معاينات أو تحميلًا.',read='https://aco.dlib.nyu.edu/book/columbia_aco001618',src='ACO، نسخة مكتبات جامعة كولومبيا',cites=['alchemy.html']),
dict(g='alchemy',id='kraus',kind='link',title='جابر بن حيان: مساهمة في تاريخ الأفكار العلمية في الإسلام (كراوس)، الجزء الأول',author='Paul Kraus',year='القاهرة، 1943م',
 blurb='دراسة حديثة لمجموعة الكتب الجابرية. نستند إليها في قولنا إن النسبة إلى جابر موضع بحث.',lic='رابط فقط: مؤلفها توفي سنة 1944 وكتابه غالبًا ما يزال محميًا. السنة من صفحة العنوان في النسخة المصورة (فهرسة archive.org تكتب 1942).',read=A+'kraus-paul-jabir-ibn-hayyan-1',src='archive.org',cites=['alchemy.html','alchemy-fihrist.html']),
dict(g='alchemy',id='kraus2',kind='link',title='مختار رسائل جابر بن حيان (نشرة كراوس)',author='Paul Kraus',year='1354هـ / 1935م',
 blurb='مختارات من رسائل جابر بتحقيق كراوس.',lic='رابط فقط: نشرة محققة حديثة قد تكون محمية.',read=A+'AAlexandrina-157115',src='archive.org (مكتبة الإسكندرية)',cites=['alchemy.html']),
dict(g='energy',id='hind',kind='link',title='تحقيق ما للهند من مقولة مقبولة في العقل أو مرذولة (البيروني)',author='أبو الريحان البيروني، نشرة Eduard Sachau',year='لندن، 1887م',
 blurb='ذكرناه في صفحة الطاقة لأن البيروني ترجم فيه يوغاسوترا باتنجلي بحسب «إيرانيكا». لم نقرأ نص الترجمة ولم نبنِ عليه شيئًا.',lic='رابط فقط: نسخة archive.org مرخصة CC BY-NC-ND، فلا ننسخ منها شيئًا.',read=A+'TahkikMaLilHindMenMaqola',src='archive.org',cites=['energy.html']),
dict(g='frequencies',id='ikhwan',kind='full',title='رسائل إخوان الصفا وخلّان الوفا، القسم الأول',author='إخوان الصفا',year='بومباي، 1887م',
 blurb='منه رسالة الموسيقى: استعمال الموسيقى في المارستانات وقت الأسحار، ونسبة الأوتار إلى الأخلاط (ص٨٧ وص١٠٥).',lic='طبعة 1887: '+PD+'.',
 read=A+'in.ernet.dli.2015.323847',dl=D+'in.ernet.dli.2015.323847/2015.323847.Rasayel-Ikhwan.pdf',src='archive.org (المكتبة الرقمية للهند)',cites=['frequencies.html','music-healing.html','sources-frequencies-dowsing.html']),
dict(g='frequencies',id='helmholtz',kind='full',title='On the Sensations of Tone (هلمهولتز)، ترجمة إليس',author='Hermann von Helmholtz، ترجمة Alexander J. Ellis',year='1895م',
 blurb='الأساس الفيزيولوجي لنظرية الموسيقى. ما رجعنا إليه: الفصل الأول.',lic='طبعة 1895: '+PD+'.',
 read=A+'onsensationsofto00helmrich',dl=D+'onsensationsofto00helmrich/onsensationsofto00helmrich.pdf',src='archive.org',cites=['frequencies.html','sources-frequencies-dowsing.html']),
dict(g='frequencies',id='canon',kind='link',title='القانون في الطب (ابن سينا)، النص العربي',author='ابن سينا (ت. 428هـ / 1037م)',year='نص رقمي حديث',
 blurb='نص رقمي مرقّم الصفحات عن طبعة نيودلهي (1981 إلى 1989) في مدونة فورتسبورغ. رجعنا إليه في ج1 ص333 لصفحة الشفاء بالموسيقى.',lic='الرخصة: CC BY-SA (جامعة فورتسبورغ). ملف XML كامل فنذكره رابطًا فقط.',read='https://www.arabic-latin-corpus.philosophie.uni-wuerzburg.de/text/Avic_Canon_ar.xml',src='Arabic-Latin Corpus، جامعة فورتسبورغ',cites=['music-healing.html']),
dict(g='dowsing',id='chevreul',kind='full',title='De la baguette divinatoire, du pendule dit explorateur et des tables tournantes (شوفرول)',author='Michel-Eugène Chevreul',year='باريس، 1854م',
 blurb='أول دراسة تجريبية للبندول والعصا. فيه تجربة البندول الشهيرة وتفسيرها بحركة اليد غير الواعية.',lic='طبعة 1854: '+PD+'.',
 read=A+'delabaguettedivi00chev',dl=D+'delabaguettedivi00chev/delabaguettedivi00chev.pdf',src='archive.org',cites=['dowsing.html','pendulum.html','sources-frequencies-dowsing.html']),
dict(g='dowsing',id='vallemont',kind='full',title='La physique occulte, ou Traité de la baguette divinatoire (فالمون)',author='Pierre Le Lorrain de Vallemont',year='باريس، 1693م',
 blurb='كتاب مطبوع سنة 1693 عن العصا الاستكشافية وطلب الماء والمعادن. قرأنا منه ج1 الفصل الأول، ص16 إلى 18.',lic='طبعة 1693: '+PD+'.',
 read=A+'laphysiqueoccult00vall',dl=D+'laphysiqueoccult00vall/laphysiqueoccult00vall.pdf',src='archive.org',cites=['dowsing.html','sources-frequencies-dowsing.html']),
dict(g='dowsing',id='carpenter',kind='full',title='On the Influence of Suggestion in Modifying and Directing Muscular Movement (كاربنتر)',author='William B. Carpenter',year='1852م',
 blurb='بحث صغير عن تأثير الإيحاء في الحركة العضلية بلا إرادة. ذكرناه في صفحة الاستشعار عند تفسير حركة البندول.',lic='علامة «الملك العام» على archive.org.',
 read=A+'b22377074',dl=D+'b22377074/b22377074.pdf',src='archive.org (المجمع الملكي للجراحين)',cites=['dowsing.html','sources-frequencies-dowsing.html']),
dict(g='geomancy',id='agrippa',kind='link',title='الكتاب الرابع من الفلسفة الخفية: في علم الرمل (أغريبا المنسوب)',author='منسوب إلى Henry Cornelius Agrippa',year='الترجمة الإنجليزية 1655م',
 blurb='نص قديم يعطي الأشكال الستة عشر وأسماءها اللاتينية ونسبتها إلى الكواكب. منه رسوم الأشكال في أداة الرمل.',lic='رابط إلى النص على ويكي مصدر فقط.',read='https://en.wikisource.org/wiki/Fourth_Book_of_Occult_Philosophy/Of_Geomancy',src='Wikisource',cites=['geomancy.html']),
dict(g='geomancy',id='muqaddima',kind='link',title='المقدمة (ابن خلدون)، نشر سيد حسين',author='ابن خلدون (ت. 808هـ)',year='لا تاريخ للطبعة في بيانات الأرشيف',
 blurb='في فصل أحكام النجوم يذكر خط الرمل وقول «كان نبي يخط». قاعدة جمع الأشكال من ص١٢٧ من هذه النسخة المصورة (قرأنا الصفحة نفسها).',lic='رابط فقط: لا نعرف تاريخ هذه الطبعة ولا وضع حقوقها.',
 read=A+'in.ernet.dli.2015.488892',src='archive.org (المكتبة الرقمية للهند)',cites=['geomancy.html']),
dict(g='alchemy',id='ghaya',kind='link',title='غاية الحكيم (المنسوبة إلى المجريطي)، نص طبعة ليبزغ',author='منسوب إلى مسلمة بن أحمد المجريطي (القرن 4هـ)، نشرة Hellmut Ritter',year='ليبزغ، 1933م',
 blurb='من أشهر المتون العربية في السحر والطلسمات. نص تاريخي نضعه للرجوع والدراسة، لا للعمل به.',lic='رابط فقط: نشرة 1933 حديثة نسبيًا وحقوقها غير محسومة لدينا، فلا معاينات ولا تحميل.',read=A+'picatrix-ghayat-al-hakim-al-majriti',src='archive.org',cites=[]),
dict(g='alchemy',id='berthelot',kind='full',title='تاريخ العلوم في العصور الوسطى: الكيمياء (برتيلو)، الجزءان 1 و3',author='Marcellin Berthelot',year='باريس، 1893م',
 blurb='مرجع تأسيسي لتاريخ الكيمياء العربية والوسيطية. رجعنا إلى الجزء الثالث («الكيمياء العربية») في صفحات الخيمياء.',lic='طبعة 1893: '+PD+' (مسح Google على archive.org).',
 read=A+'histoiredesscie00duvagoog',dl=D+'histoiredesscie00duvagoog/histoiredesscie00duvagoog.pdf',read2=A+'histoiredesscie01duvagoog',dl2=D+'histoiredesscie01duvagoog/histoiredesscie01duvagoog.pdf',vols=True,src='archive.org',
 cites=['alchemy.html','alchemy-stages.html','alchemy-lineage.html','alchemy-fihrist.html','sources-alchemy-energy.html','sources.html']),
dict(g='alchemy',id='geber',kind='full',title='أعمال جيبر اللاتيني الكاملة، ترجمة راسل الإنجليزية (The Works of Geber)',author='«جيبر» اللاتيني (مؤلف مجهول، أوائل القرن 14م)، ترجمة Richard Russell',year='لندن، 1678م أو 1686م (التاريخ مشوش في المسح)',
 blurb='من أوضح نصوص الكيمياء الوسيطية عمليًا، بترجمة راسل الإنجليزية.',lic='طبعة لندن القديمة: '+PD+'. ملاحظة: فهرسة archive.org تنسب العمل خطأً إلى هولميارد؛ النص ترجمة راسل كما في صفحة العنوان.',
 read=A+'WorksOfGeber',dl=D+'WorksOfGeber/Works%20of%20Geber%20by%20Robert%20J%20Holmyrad.pdf',src='archive.org',cites=[]),
dict(g='alchemy',id='turba',kind='full',title='توربا الفلاسفة، ترجمة وايت الإنجليزية (The Turba Philosophorum)',author='نص لاتيني أصله على الأرجح عربي، ترجمة A. E. Waite',year='لندن، 1896م',
 blurb='حوار قديم في الصنعة على ألسنة فلاسفة يونان، بترجمة وايت عن اللاتينية.',lic='طبعة 1896: '+PD+'.',
 read=A+'alchemyturbaphil00waitrich',dl=D+'alchemyturbaphil00waitrich/alchemyturbaphil00waitrich.pdf',src='archive.org',cites=[]),
dict(g='alchemy',id='rosarium',kind='full',title='«صنعة صناعة الذهب» (Artis Auriferae)، المجلد الثاني، وفيه «بستان الفلاسفة»',author='جماعة مؤلفين (منهم مريانوس الروماني، بترجمة روبرت القستري)',year='بازل، 1593م',
 blurb='مجمع لاتيني للمتن الكيميائي الوسيطي؛ أشهر ما فيه «بستان الفلاسفة» بنسخته المصورة بالأشكال.',lic='طبعة 1593: '+PD+'. الرقمنة من مكتبة BIU Santé برخصة Etalab المفتوحة.',
 read=A+'BIUSante_pharma_res011411',dl=D+'BIUSante_pharma_res011411/BIUSante_pharma_res011411.pdf',src='archive.org (مكتبة BIU Santé)',cites=[]),
dict(g='alchemy',id='musaeum',kind='full',title='المتحف الهرمسي (Musaeum Hermeticum)',author='جماعة مؤلفين',year='فرانكفورت، 1678م',
 blurb='مختارات من النصوص الهرمسية اللاتينية في إحدى وعشرين رسالة، منها «المفاتيح الاثني عشر» لباسيليوس فالنتينوس.',lic='طبعة 1678: '+PD+'.',
 read=A+'musaeumhermeticu00meri',dl=D+'musaeumhermeticu00meri/musaeumhermeticu00meri.pdf',src='archive.org',cites=[]),
dict(g='alchemy',id='theatrum',kind='full',title='مسرح الكيمياء (Theatrum Chemicum)، الجزء الخامس',author='جماعة مؤلفين، طبعة ورثة لازار زتزنر',year='ستراسبورغ، 1622م (المقدمة مؤرخة في كانون الثاني 1621)',
 blurb='من أكبر المجاميع اللاتينية لنصوص الصنعة؛ المعروض هنا الجزء الخامس (Volumen Quintum).',lic='علامة الملك العام على archive.org (مسح Google).',
 read=A+'bub_gb_KyoK5HlEZNsC',dl=D+'bub_gb_KyoK5HlEZNsC/bub_gb_KyoK5HlEZNsC.pdf',src='archive.org',cites=[]),
dict(g='alchemy',id='ashmole',kind='full',title='المسرح الكيميائي البريطاني (Theatrum Chemicum Britannicum)، آشمول',author='Elias Ashmole',year='لندن، 1652م',
 blurb='ديوان الشعر الكيميائي الإنجليزي القديم، جمعه آشمول من المخطوطات مع حواشيه.',lic='طبعة 1652: '+PD+'. نسخة مكتبة ويلكم على archive.org.',
 read=A+'b20458241_0002',dl=D+'b20458241_0002/b20458241_0002.pdf',src='archive.org (مجموعة ويلكم)',cites=[]),
dict(g='alchemy',id='atalanta',kind='full',title='أتالانتا الهاربة (Atalanta Fugiens)، مايكل ماير',author='Michael Maier',year='أوبنهايم، 1618م',
 blurb='خمسون شعارًا مصورًا في أسرار الصنعة بالنقش والبيت والنغم، من أشهر كتب الشعارات الكيميائية.',lic='طبعة 1618: '+PD+'. نسخة مكتبة غيتي على archive.org.',
 read=A+'atalantafugiensh00maie',dl=D+'atalantafugiensh00maie/atalantafugiensh00maie.pdf',src='archive.org (مكتبة غيتي)',cites=[]),
dict(g='huruf',id='shams',kind='link',title='شمس المعارف الكبرى ولطائف العوارف (البوني)، الجزء الأول',author='أحمد بن علي البوني (ت. 622هـ)',year='مصر، المطبعة الحسينية المصرية، 1347هـ',
 blurb='صفحة العنوان في النسخة الممسوحة (الورقة 13) تقول: «الجزء الأول من كتاب شمس المعارف الكبرى ولطائف العوارف»، ويليه رسائل للسيد عبد القادر الأدهمي، «طبع بالمطبعة الحسينية المصرية سنة 1347هـ». نذكر منه ص١٠: ترتيب أبجد للحروف العشرة الأولى وأن الحروف ثمانية وعشرون؛ ولم نجد فيما قرأناه جدول القيم الكامل.',lic='رابط فقط. يعرضه مشروع المجموعات العربية على الإنترنت (ACO)، ونحن نضع رابطًا إلى المصدر ولا نحتفظ بنسخة.',
 read='https://sites.dlib.nyu.edu/viewer/books/aub_aco001434/display?lang=ar'    ,src='المجموعات العربية على الإنترنت (ACO)، نسخة الجامعة الأمريكية في بيروت',cites=['huruf.html']),
]
import subprocess,glob
H={}
for f in glob.glob('library/img/*.webp'):
    n=os.path.basename(f)[:-5]; i=int(n[-1]); H[(n[:-2],i)]=int(subprocess.check_output(['identify','-format','%h',f]))
def h1(f):
    m=re.search(r'<h1>([^<]*)',open(f,encoding='utf-8').read()); return m.group(1).strip() if m else f
H1={}
def title_of(f):
    if f not in H1: H1[f]=h1(f)
    return H1[f]
e=html.escape
SUM={}
for m in re.finditer(r'<!-- (b-[a-z0-9-]+)[^>]*?-->\s*(.*?)(?=<!-- b-|\Z)',open('scripts/card_summaries.html',encoding='utf-8').read(),re.S): SUM[m.group(1)[2:]]=m.group(2).strip()
JS = """
<script>
(function(){
 var q=document.getElementById('lq'),cnt=document.getElementById('lcnt');
 var secs=[].slice.call(document.querySelectorAll('details.libsec'));
 var AR='٠١٢٣٤٥٦٧٨٩';
 function norm(t){return t.replace(/[\\u064B-\\u0652\\u0640]/g,'').replace(/[أإآ]/g,'ا').toLowerCase()}
 function apply(){
  var v=norm(q.value.trim()),n=0;
  secs.forEach(function(d){
   if(!v){d.open=false;d.hidden=false;d.querySelectorAll('article.book').forEach(function(a){a.hidden=false});return}
   var hit=false;
   d.querySelectorAll('article.book').forEach(function(a){
    var t=norm(a.querySelector('h3').textContent+' '+a.querySelector('.meta').textContent);
    var m=t.indexOf(v)>-1;a.hidden=!m;if(m){hit=true;n++}
   });
   d.open=hit;d.hidden=!hit;
  });
  if(!v){cnt.hidden=true;return}
  cnt.hidden=false;
  cnt.textContent=n?('عدد النتائج: '+String(n).replace(/\\d/g,function(d){return AR[+d]})):'لا نتيجة بهذا الاسم؛ جرّب كلمة أخرى.';
 }
 q.addEventListener('input',apply);
 document.querySelectorAll('.libnav a').forEach(function(a){a.addEventListener('click',function(){var d=document.getElementById(a.getAttribute('href').slice(1));if(d)d.open=true})});
 if(location.hash){var d0=document.getElementById(location.hash.slice(1));while(d0){if(d0.tagName==='DETAILS')d0.open=true;d0=d0.parentElement}}
})();
</script>
"""

out=[]
out.append('''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="مكتبة الكتب التي استعملناها في الموقع: لكل كتاب معاينة وروابط للقراءة والتحميل من مصدره الأصلي، موزعة على أقسام الموقع."><link rel="canonical" href="https://aba-alsadq-alahmdy.github.io/library.html"><title>المكتبة: الكتب التي استعملناها · أبا الصادق الأحمدي</title><link rel="stylesheet" href="/assets/fonts.css"><link rel="stylesheet" href="/assets/site.css?v=9"><link rel="stylesheet" href="/assets/library.css?v=3"></head><body><div id="nav"></div><script src="/assets/nav.js?v=9"></script><main>
<h1>المكتبة</h1>
<p>هذه الكتب التي رجعنا إليها في صفحات الموقع، موزعة على الأقسام. وبعضها أضفناه للقراءة والمقارنة فقط، ويُبيَّن ذلك في سطر المصدر تحت كل كتاب. لا نحتفظ في هذه الصفحة بنسخ منها (والاستثناء الوحيد قارئ صفحات الكتاب المنسوب إلى أبي معشر في <a href="/abumashar.html">صفحته الخاصة</a>): كل رابط للقراءة أو للتحميل يذهب إلى المصدر الذي أخذنا منه الكتاب (archive.org أو مكتبة جامعة نيويورك أو الجهة الناشرة).</p>
<div class="note">كل كتاب عرضنا له معاينة وزر تحميل فهو في الملك العام أو برخصة مفتوحة. ما كان حديثًا أو حقوقه غير محسومة وضعنا له رابطًا فقط، بلا صور ولا تحميل.</div>
<div class="libsearch"><input type="search" id="lq" placeholder="ابحث في المكتبة باسم الكتاب أو المؤلف" aria-label="ابحث في المكتبة"><p class="src" id="lcnt" hidden></p></div>
<nav class="libnav" aria-label="أقسام المكتبة">'''+''.join('<a href="#%s">%s</a>'%(g,e(t)) for g,t,_ in GROUPS)+'</nav>\n')
def arn(n):
    return str(n).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
def books_n(n):
    return 'كتاب واحد' if n==1 else ('كتابان' if n==2 else (arn(n)+' كتب' if n<=10 else arn(n)+' كتابًا'))
for g,t,page in GROUPS:
    cards=[x for x in B if x['g']==g]
    out.append('<details class="libsec" id="%s"><summary><h2>%s</h2><span class="cnt">%s</span></summary>\n'%(g,e(t),books_n(len(cards))))
    for b in cards:
        out.append('<article class="card book" id="b-%s"><h3>%s</h3>'%(b['id'],e(b['title'])))
        out.append('<p class="meta">%s · %s</p>'%(e(b['author']),e(b['year'])))
        if b['kind']=='full':
            out.append('<div class="pv">'+''.join('<img src="/library/img/%s-%d.webp" width="320" height="%d" loading="lazy" alt="%s: معاينة %d من 3">'%(b['id'],i,H.get((b['id'],i),500),e(b['title']),i) for i in (1,2,3))+'</div>')
        out.append('<p>%s</p>'%e(b['blurb']))
        out.append(SUM.get(b['id'],''))
        out.append('<p class="lic">%s</p>'%e(b['lic']))
        if b.get('vols'):
            btns='<a class="btn" href="%s" rel="noopener">اقرأ الجزء الأول عند المصدر</a>'%b['read']+'<a class="btn" href="%s" rel="noopener">اقرأ الجزء الثالث عند المصدر</a>'%b['read2']
            btns+='<a class="btn sec" href="%s" rel="noopener">تحميل PDF ج1</a>'%b['dl']+'<a class="btn sec" href="%s" rel="noopener">تحميل PDF ج3</a>'%b['dl2']
        else:
            btns='<a class="btn" href="%s" rel="noopener">%s</a>'%(b['read'],'اقرأ عند المصدر' if b['kind']!='link' else 'افتح عند المصدر')
            if b['kind']=='full': btns+='<a class="btn sec" href="%s" rel="noopener">تحميل PDF من المصدر</a>'%b['dl']
        out.append('<div class="row">%s</div>'%btns)
        out.append('<p class="src">المصدر: %s. %s</p></article>\n'%(e(b['src']),('يُذكر في: '+'؛ '.join('<a href="/%s">%s</a>'%(c,e(title_of(c))) for c in b['cites'])) if b['cites'] else 'أضفناه للقراءة والمقارنة، ولم نبنِ عليه شيئًا في صفحات الموقع.'))
    out.append('</details>\n')
out.append('<p class="src">إن لاحظت كتابًا نقلنا عنه ولم نذكره، أخبرنا ونصحح.</p>\n')
out.append(JS)
out.append('</main><footer>أبا الصادق الأحمدي</footer></body></html>\n')
open('library.html','w',encoding='utf-8').write(''.join(out))
print('books',len(B))

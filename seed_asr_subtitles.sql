-- 由 scripts/extract_subtitles.py 自动生成（真实视频 ASR 台词与时间轴）
-- 幂等脚本，可重复执行

-- 《盛宴散尽，明珠初醒》第 1 集（74 句，155s）
UPDATE episode e SET script_text = '两个脏东西也陪进我贺家的门!
滚!
你叫谁脏东西?
我女儿嫁人不是来你贺家受辱的!
你说什么东西?
你敢动我?
我再冲也轮不到你骑在我老婆女儿头上!
他要是认你们两个性就别想进我贺家的门!
贺家的门?
你以为我女儿稀罕?
有点解!
那就不解!
你儿子也别想娶!
婚礼庭!
你说什么东西?
你敢替我贺家做主?
徐董!
闭嘴!
徐董夫人
你们确定要穿成这样去见小姐?
我女儿四岁被拐
找了整整二十年
好不容易找到
今天偏偏是她结婚的日子
我本来想把这些年给她攒的嫁妆都带来
你倒好
死活不让
还叫我穿成这样
借妆早晚是她的
我今天就想看看
她要嫁的这个人到底值不值?
站住!
捡垃圾去后门!
我们是来参加婚礼的
我是新娘许志元的母亲
新娘是个孤儿
你们这两个乞丐
不滚一边去
今天是我大喜的日子
敢人家做什么?
你没事吧?
志元
你们两个相把老胡说什么呢?
我没胡说
你四岁时走丢
左屁股有个心形胎计
妈留了照片
你们真的是我的父母
我十三二十年的父母
少夫人
别被人骗了
这要是让少爷知道
你婚还结不结了?
管家
还愣着做什么?
他不认我们
听见没有
还不快滚!
谁让你敢人了?
我爸妈去煮桌
煮桌?
他们是我父母
我的婚礼
他们就该做那里
南方是谁?
贺廷州
贺氏建设的公子
他们最近正忙着
竞标许施的程兰湾项目
贺家
他们要是能好好待我女儿
这项目就给他们吧
你疯了吗?
什么人你都往煮桌上带', duration_sec = 155 FROM drama d WHERE e.drama_id = d.id AND d.title = '盛宴散尽，明珠初醒' AND e.episode_no = 1;
INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) SELECT e.id, 'zh-CN', '[{"startSec": 0.05, "endSec": 3.05, "text": "两个脏东西也陪进我贺家的门!"}, {"startSec": 3.05, "endSec": 4.05, "text": "滚!"}, {"startSec": 4.05, "endSec": 6.05, "text": "你叫谁脏东西?"}, {"startSec": 6.05, "endSec": 9.05, "text": "我女儿嫁人不是来你贺家受辱的!"}, {"startSec": 9.05, "endSec": 10.05, "text": "你说什么东西?"}, {"startSec": 10.05, "endSec": 11.05, "text": "你敢动我?"}, {"startSec": 11.05, "endSec": 15.05, "text": "我再冲也轮不到你骑在我老婆女儿头上!"}, {"startSec": 15.05, "endSec": 18.82, "text": "他要是认你们两个性就别想进我贺家的门!"}, {"startSec": 18.82, "endSec": 19.82, "text": "贺家的门?"}, {"startSec": 19.82, "endSec": 21.82, "text": "你以为我女儿稀罕?"}, {"startSec": 21.82, "endSec": 23.84, "text": "有点解!"}, {"startSec": 23.84, "endSec": 24.84, "text": "那就不解!"}, {"startSec": 24.84, "endSec": 25.84, "text": "你儿子也别想娶!"}, {"startSec": 25.84, "endSec": 26.84, "text": "婚礼庭!"}, {"startSec": 26.84, "endSec": 27.84, "text": "你说什么东西?"}, {"startSec": 27.84, "endSec": 28.84, "text": "你敢替我贺家做主?"}, {"startSec": 28.84, "endSec": 29.84, "text": "徐董!"}, {"startSec": 29.84, "endSec": 38.97, "text": "闭嘴!"}, {"startSec": 38.97, "endSec": 39.97, "text": "徐董夫人"}, {"startSec": 39.97, "endSec": 41.97, "text": "你们确定要穿成这样去见小姐?"}, {"startSec": 41.97, "endSec": 44.51, "text": "我女儿四岁被拐"}, {"startSec": 44.51, "endSec": 45.51, "text": "找了整整二十年"}, {"startSec": 45.51, "endSec": 46.51, "text": "好不容易找到"}, {"startSec": 46.51, "endSec": 48.51, "text": "今天偏偏是她结婚的日子"}, {"startSec": 48.51, "endSec": 51.51, "text": "我本来想把这些年给她攒的嫁妆都带来"}, {"startSec": 51.51, "endSec": 52.51, "text": "你倒好"}, {"startSec": 52.51, "endSec": 53.51, "text": "死活不让"}, {"startSec": 53.51, "endSec": 54.51, "text": "还叫我穿成这样"}, {"startSec": 54.51, "endSec": 55.51, "text": "借妆早晚是她的"}, {"startSec": 55.51, "endSec": 57.51, "text": "我今天就想看看"}, {"startSec": 57.51, "endSec": 59.51, "text": "她要嫁的这个人到底值不值?"}, {"startSec": 59.51, "endSec": 64.54, "text": "站住!"}, {"startSec": 64.54, "endSec": 68.21, "text": "捡垃圾去后门!"}, {"startSec": 68.21, "endSec": 70.21, "text": "我们是来参加婚礼的"}, {"startSec": 70.21, "endSec": 72.21, "text": "我是新娘许志元的母亲"}, {"startSec": 72.21, "endSec": 73.21, "text": "新娘是个孤儿"}, {"startSec": 73.21, "endSec": 74.21, "text": "你们这两个乞丐"}, {"startSec": 74.21, "endSec": 75.21, "text": "不滚一边去"}, {"startSec": 75.21, "endSec": 79.0, "text": "今天是我大喜的日子"}, {"startSec": 79.0, "endSec": 80.0, "text": "敢人家做什么?"}, {"startSec": 80.0, "endSec": 81.19, "text": "你没事吧?"}, {"startSec": 81.19, "endSec": 82.19, "text": "志元"}, {"startSec": 82.19, "endSec": 88.64, "text": "你们两个相把老胡说什么呢?"}, {"startSec": 88.64, "endSec": 89.64, "text": "我没胡说"}, {"startSec": 89.64, "endSec": 93.14, "text": "你四岁时走丢"}, {"startSec": 93.14, "endSec": 95.14, "text": "左屁股有个心形胎计"}, {"startSec": 95.14, "endSec": 96.27, "text": "妈留了照片"}, {"startSec": 96.27, "endSec": 101.54, "text": "你们真的是我的父母"}, {"startSec": 101.54, "endSec": 103.79, "text": "我十三二十年的父母"}, {"startSec": 103.79, "endSec": 107.29, "text": "少夫人"}, {"startSec": 107.29, "endSec": 108.29, "text": "别被人骗了"}, {"startSec": 108.29, "endSec": 110.29, "text": "这要是让少爷知道"}, {"startSec": 110.29, "endSec": 111.29, "text": "你婚还结不结了?"}, {"startSec": 111.29, "endSec": 112.45, "text": "管家"}, {"startSec": 112.45, "endSec": 114.54, "text": "还愣着做什么?"}, {"startSec": 114.54, "endSec": 116.12, "text": "他不认我们"}, {"startSec": 116.12, "endSec": 118.46, "text": "听见没有"}, {"startSec": 118.46, "endSec": 119.46, "text": "还不快滚!"}, {"startSec": 119.46, "endSec": 122.58, "text": "谁让你敢人了?"}, {"startSec": 122.58, "endSec": 124.06, "text": "我爸妈去煮桌"}, {"startSec": 124.06, "endSec": 125.06, "text": "煮桌?"}, {"startSec": 125.06, "endSec": 127.99, "text": "他们是我父母"}, {"startSec": 127.99, "endSec": 128.99, "text": "我的婚礼"}, {"startSec": 128.99, "endSec": 129.99, "text": "他们就该做那里"}, {"startSec": 129.99, "endSec": 133.49, "text": "南方是谁?"}, {"startSec": 133.49, "endSec": 134.49, "text": "贺廷州"}, {"startSec": 134.49, "endSec": 135.49, "text": "贺氏建设的公子"}, {"startSec": 135.49, "endSec": 136.49, "text": "他们最近正忙着"}, {"startSec": 136.49, "endSec": 137.49, "text": "竞标许施的程兰湾项目"}, {"startSec": 137.49, "endSec": 138.49, "text": "贺家"}, {"startSec": 138.49, "endSec": 140.81, "text": "他们要是能好好待我女儿"}, {"startSec": 140.81, "endSec": 141.81, "text": "这项目就给他们吧"}, {"startSec": 141.81, "endSec": 152.95, "text": "你疯了吗?"}, {"startSec": 152.95, "endSec": 154.95, "text": "什么人你都往煮桌上带"}]', CURRENT_TIMESTAMP FROM episode e JOIN drama d ON e.drama_id = d.id WHERE d.title = '盛宴散尽，明珠初醒' AND e.episode_no = 1 ON CONFLICT (episode_id, lang) DO UPDATE SET cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;

-- 《盛宴散尽，明珠初醒》第 2 集（48 句，150s）
UPDATE episode e SET script_text = '保安呐!这两个臭气盖给我轰出去!
亲家母,我们是之远的亲生父母,
刚谁是你亲家母?
我儿子娶的是孤儿,哪儿冒出两个要犯的爹妈?
天啊天啊,贺家怎么招上了这种穷亲戚?
碰瓷的吧,真会气!
听见没?快!
好不好?他们真是我父母!
让两个叫光子做主桌,
贺家的脸往哪儿放?
是,是我们给贺总丢脸了!
庭昭,你说话啊,他们是我爸妈!
爸,妈,今天是大喜的日子,别让外人看了笑话。
爸,妈,没想到今天能和二老团聚。
好女婿。
这孩子看着还算懂事,知道护着枝牙。
手滑了,不过没关系。
反正你们平时在街上要饭,
地上捡的东西也吃惯了。
舔干净!
贺庭昭,你干什么?
叫你们一声爸妈还真敢答应,给你们脸了!
就是,我们贺家是什么门地,你们算什么东西?
一个孤儿突然冒出爹妈,安的什么心?
贺家娶她已经是扶贫了。
我靠自己的设计吃饭,没拿贺家一分钱,
真要细算,是你们贺家靠我才拿下了那么多项目!
智遥姐,你怎么能这么说呢?
如果没有庭舟,哪有你今天啊?
庭舟哥为了今天的婚礼,可是忙得几晚没睡呢?
你的戒指哪儿来的?
对不起,智遥姐。
我实在是太喜欢你的婚戒了,
庭舟哥哥这才送我的,不过虽然款式一样,
但我的是六克拉哦,
你拿我的设计去给他订做戒指,
你们这对鬼...
够了!
不就是个戒指吗?
若为帮公司拿下多少项目,
你呢,除了征风出坐还会什么?
放肆!
你算个什么东西,也敢把我许家的女儿!
你算什么东西,也敢拍贺家的桌子!
我算什么?
只要我一个电话,你们贺家!
淑姨!
祈祷致远!', duration_sec = 150 FROM drama d WHERE e.drama_id = d.id AND d.title = '盛宴散尽，明珠初醒' AND e.episode_no = 2;
INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) SELECT e.id, 'zh-CN', '[{"startSec": 1.04, "endSec": 4.04, "text": "保安呐!这两个臭气盖给我轰出去!"}, {"startSec": 4.04, "endSec": 7.04, "text": "亲家母,我们是之远的亲生父母,"}, {"startSec": 7.04, "endSec": 8.04, "text": "刚谁是你亲家母?"}, {"startSec": 8.04, "endSec": 12.04, "text": "我儿子娶的是孤儿,哪儿冒出两个要犯的爹妈?"}, {"startSec": 12.04, "endSec": 15.04, "text": "天啊天啊,贺家怎么招上了这种穷亲戚?"}, {"startSec": 15.04, "endSec": 17.04, "text": "碰瓷的吧,真会气!"}, {"startSec": 17.04, "endSec": 19.61, "text": "听见没?快!"}, {"startSec": 19.61, "endSec": 21.64, "text": "好不好?他们真是我父母!"}, {"startSec": 21.64, "endSec": 25.6, "text": "让两个叫光子做主桌,"}, {"startSec": 25.6, "endSec": 26.6, "text": "贺家的脸往哪儿放?"}, {"startSec": 26.6, "endSec": 29.6, "text": "是,是我们给贺总丢脸了!"}, {"startSec": 30.6, "endSec": 33.69, "text": "庭昭,你说话啊,他们是我爸妈!"}, {"startSec": 33.69, "endSec": 38.39, "text": "爸,妈,今天是大喜的日子,别让外人看了笑话。"}, {"startSec": 39.39, "endSec": 43.86, "text": "爸,妈,没想到今天能和二老团聚。"}, {"startSec": 44.86, "endSec": 46.38, "text": "好女婿。"}, {"startSec": 46.38, "endSec": 49.41, "text": "这孩子看着还算懂事,知道护着枝牙。"}, {"startSec": 49.41, "endSec": 60.28, "text": "手滑了,不过没关系。"}, {"startSec": 60.28, "endSec": 62.28, "text": "反正你们平时在街上要饭,"}, {"startSec": 62.28, "endSec": 64.28, "text": "地上捡的东西也吃惯了。"}, {"startSec": 64.28, "endSec": 65.31, "text": "舔干净!"}, {"startSec": 65.31, "endSec": 67.86, "text": "贺庭昭,你干什么?"}, {"startSec": 68.86, "endSec": 71.95, "text": "叫你们一声爸妈还真敢答应,给你们脸了!"}, {"startSec": 71.95, "endSec": 74.95, "text": "就是,我们贺家是什么门地,你们算什么东西?"}, {"startSec": 75.95, "endSec": 79.37, "text": "一个孤儿突然冒出爹妈,安的什么心?"}, {"startSec": 80.37, "endSec": 82.53, "text": "贺家娶她已经是扶贫了。"}, {"startSec": 83.53, "endSec": 86.88, "text": "我靠自己的设计吃饭,没拿贺家一分钱,"}, {"startSec": 86.88, "endSec": 90.88, "text": "真要细算,是你们贺家靠我才拿下了那么多项目!"}, {"startSec": 91.88, "endSec": 96.25, "text": "智遥姐,你怎么能这么说呢?"}, {"startSec": 96.25, "endSec": 99.25, "text": "如果没有庭舟,哪有你今天啊?"}, {"startSec": 99.25, "endSec": 102.28, "text": "庭舟哥为了今天的婚礼,可是忙得几晚没睡呢?"}, {"startSec": 103.28, "endSec": 106.14, "text": "你的戒指哪儿来的?"}, {"startSec": 106.14, "endSec": 110.34, "text": "对不起,智遥姐。"}, {"startSec": 110.34, "endSec": 112.34, "text": "我实在是太喜欢你的婚戒了,"}, {"startSec": 112.34, "endSec": 115.34, "text": "庭舟哥哥这才送我的,不过虽然款式一样,"}, {"startSec": 115.34, "endSec": 117.34, "text": "但我的是六克拉哦,"}, {"startSec": 117.34, "endSec": 121.65, "text": "你拿我的设计去给他订做戒指,"}, {"startSec": 121.65, "endSec": 122.65, "text": "你们这对鬼..."}, {"startSec": 122.65, "endSec": 123.65, "text": "够了!"}, {"startSec": 123.65, "endSec": 127.12, "text": "不就是个戒指吗?"}, {"startSec": 127.12, "endSec": 129.15, "text": "若为帮公司拿下多少项目,"}, {"startSec": 129.15, "endSec": 131.15, "text": "你呢,除了征风出坐还会什么?"}, {"startSec": 131.15, "endSec": 132.15, "text": "放肆!"}, {"startSec": 134.5, "endSec": 138.1, "text": "你算个什么东西,也敢把我许家的女儿!"}, {"startSec": 138.1, "endSec": 141.81, "text": "你算什么东西,也敢拍贺家的桌子!"}, {"startSec": 141.81, "endSec": 142.81, "text": "我算什么?"}, {"startSec": 142.81, "endSec": 145.81, "text": "只要我一个电话,你们贺家!"}, {"startSec": 145.81, "endSec": 147.16, "text": "淑姨!"}, {"startSec": 147.16, "endSec": 149.89, "text": "祈祷致远!"}]', CURRENT_TIMESTAMP FROM episode e JOIN drama d ON e.drama_id = d.id WHERE d.title = '盛宴散尽，明珠初醒' AND e.episode_no = 2 ON CONFLICT (episode_id, lang) DO UPDATE SET cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;

-- 《盛宴散尽，明珠初醒》第 3 集（62 句，160s）
UPDATE episode e SET script_text = '这是最后上了。
再等一等,我想看这一人还能烂到什么程度。
是我们二个老骨头不懂规矩,我们势力,我道歉!
宠玥真棒! 一句道歉就完了。
盾阿姨被吓得不清,总得有点诚意吧。
你想怎么样?
方若薇,你别欺人太甚!
我欺人太甚,他们让所有人下不来台,总得收场吧!
給賀阿姨陪個博士
膝蓋留給天地父母
不必留給畜生
這個後生倒是一點不嫌棄我
大廳廣中之下逼迫長輩下跪
賀家真是讓人大開眼界
陸續白
這是我的婚禮
你給外人插什麼嘴
蘇學長
沒事
怎麼
看到你心心念念的學妹要嫁給我
心裡酸了
賀廷州
學長只是看不慣你的坐牌
你沒資格侮辱他
這麼護著這個野男人
怎麼
還沒進賀家門
就給自己找好下家了
方若薇
你少在這血口噴人
明明是你早跟賀廷州
偷摸在一塊兒了
廷州
他怎麼能這麼誣陷我
你瘋夠了沒有
若薇那麼善良
你憑什麼好他
沒教養的野丫頭
若薇可是知名設計師
家事清白
你算什麼東西
敢質問他
祖上積了德
才能嫁到賀家
得了便宜還賣乖
也不看看自己的爸媽
還想要公平
笑話
要不是看你能幫廷州
拿下許氏的成藍彎項目
我不可能同意你進門
許之瑤
我給你最後一次機會
立刻跟這兩個要犯的斷絕關係
把他們趕出去
否則你今天
休想進我賀家的門
賀廷州
你媽說的話
也是你的意思嗎
只要我媽說的也沒錯', duration_sec = 160 FROM drama d WHERE e.drama_id = d.id AND d.title = '盛宴散尽，明珠初醒' AND e.episode_no = 3;
INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) SELECT e.id, 'zh-CN', '[{"startSec": 0.0, "endSec": 2.66, "text": "这是最后上了。"}, {"startSec": 2.66, "endSec": 6.88, "text": "再等一等,我想看这一人还能烂到什么程度。"}, {"startSec": 6.88, "endSec": 11.2, "text": "是我们二个老骨头不懂规矩,我们势力,我道歉!"}, {"startSec": 11.2, "endSec": 16.9, "text": "宠玥真棒! 一句道歉就完了。"}, {"startSec": 16.9, "endSec": 21.3, "text": "盾阿姨被吓得不清,总得有点诚意吧。"}, {"startSec": 21.3, "endSec": 23.57, "text": "你想怎么样?"}, {"startSec": 23.57, "endSec": 26.19, "text": "方若薇,你别欺人太甚!"}, {"startSec": 26.19, "endSec": 34.8, "text": "我欺人太甚,他们让所有人下不来台,总得收场吧!"}, {"startSec": 34.8, "endSec": 36.8, "text": "給賀阿姨陪個博士"}, {"startSec": 36.8, "endSec": 42.68, "text": "膝蓋留給天地父母"}, {"startSec": 42.68, "endSec": 44.77, "text": "不必留給畜生"}, {"startSec": 45.77, "endSec": 48.77, "text": "這個後生倒是一點不嫌棄我"}, {"startSec": 48.77, "endSec": 52.15, "text": "大廳廣中之下逼迫長輩下跪"}, {"startSec": 52.15, "endSec": 54.15, "text": "賀家真是讓人大開眼界"}, {"startSec": 54.15, "endSec": 56.15, "text": "陸續白"}, {"startSec": 56.15, "endSec": 57.15, "text": "這是我的婚禮"}, {"startSec": 57.15, "endSec": 59.15, "text": "你給外人插什麼嘴"}, {"startSec": 59.15, "endSec": 60.72, "text": "蘇學長"}, {"startSec": 60.72, "endSec": 61.72, "text": "沒事"}, {"startSec": 61.72, "endSec": 63.43, "text": "怎麼"}, {"startSec": 63.43, "endSec": 66.56, "text": "看到你心心念念的學妹要嫁給我"}, {"startSec": 66.56, "endSec": 67.68, "text": "心裡酸了"}, {"startSec": 67.68, "endSec": 70.87, "text": "賀廷州"}, {"startSec": 70.87, "endSec": 72.87, "text": "學長只是看不慣你的坐牌"}, {"startSec": 72.87, "endSec": 76.85, "text": "你沒資格侮辱他"}, {"startSec": 76.85, "endSec": 78.85, "text": "這麼護著這個野男人"}, {"startSec": 78.85, "endSec": 79.85, "text": "怎麼"}, {"startSec": 79.85, "endSec": 81.85, "text": "還沒進賀家門"}, {"startSec": 81.85, "endSec": 83.85, "text": "就給自己找好下家了"}, {"startSec": 83.85, "endSec": 85.24, "text": "方若薇"}, {"startSec": 85.24, "endSec": 87.24, "text": "你少在這血口噴人"}, {"startSec": 87.24, "endSec": 89.24, "text": "明明是你早跟賀廷州"}, {"startSec": 89.24, "endSec": 90.24, "text": "偷摸在一塊兒了"}, {"startSec": 90.24, "endSec": 94.08, "text": "廷州"}, {"startSec": 94.08, "endSec": 96.53, "text": "他怎麼能這麼誣陷我"}, {"startSec": 96.53, "endSec": 101.25, "text": "你瘋夠了沒有"}, {"startSec": 101.25, "endSec": 102.25, "text": "若薇那麼善良"}, {"startSec": 102.25, "endSec": 104.25, "text": "你憑什麼好他"}, {"startSec": 104.25, "endSec": 107.85, "text": "沒教養的野丫頭"}, {"startSec": 107.85, "endSec": 109.92, "text": "若薇可是知名設計師"}, {"startSec": 109.92, "endSec": 111.92, "text": "家事清白"}, {"startSec": 111.92, "endSec": 114.49, "text": "你算什麼東西"}, {"startSec": 114.49, "endSec": 115.49, "text": "敢質問他"}, {"startSec": 115.49, "endSec": 117.71, "text": "祖上積了德"}, {"startSec": 117.71, "endSec": 118.71, "text": "才能嫁到賀家"}, {"startSec": 118.71, "endSec": 120.71, "text": "得了便宜還賣乖"}, {"startSec": 120.71, "endSec": 122.71, "text": "也不看看自己的爸媽"}, {"startSec": 122.71, "endSec": 124.71, "text": "還想要公平"}, {"startSec": 124.71, "endSec": 126.09, "text": "笑話"}, {"startSec": 126.09, "endSec": 128.92, "text": "要不是看你能幫廷州"}, {"startSec": 128.92, "endSec": 131.92, "text": "拿下許氏的成藍彎項目"}, {"startSec": 131.92, "endSec": 134.31, "text": "我不可能同意你進門"}, {"startSec": 134.31, "endSec": 136.88, "text": "許之瑤"}, {"startSec": 136.88, "endSec": 138.88, "text": "我給你最後一次機會"}, {"startSec": 138.88, "endSec": 141.88, "text": "立刻跟這兩個要犯的斷絕關係"}, {"startSec": 141.88, "endSec": 143.88, "text": "把他們趕出去"}, {"startSec": 143.88, "endSec": 146.48, "text": "否則你今天"}, {"startSec": 146.48, "endSec": 148.48, "text": "休想進我賀家的門"}, {"startSec": 148.48, "endSec": 153.2, "text": "賀廷州"}, {"startSec": 153.2, "endSec": 154.71, "text": "你媽說的話"}, {"startSec": 154.71, "endSec": 156.71, "text": "也是你的意思嗎"}, {"startSec": 156.71, "endSec": 160.18, "text": "只要我媽說的也沒錯"}]', CURRENT_TIMESTAMP FROM episode e JOIN drama d ON e.drama_id = d.id WHERE d.title = '盛宴散尽，明珠初醒' AND e.episode_no = 3 ON CONFLICT (episode_id, lang) DO UPDATE SET cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;

-- 《这次，婚约不让了》第 1 集（91 句，158s）
UPDATE episode e SET script_text = '求求你了 给点饭吃吧
行行好 给口吃的好不好
我给你个鬼啊 滚
去 别过去
怎么了亲爱的
哎呀 那个乞丐是我同桌
以前关系还不错
她要是看见我 肯定找我借钱
赶紧绕道走吧
姑娘 行行好 给点钱买口饭吃吧
谢谢 谢谢好心人
臭小子 今天就去审家
把你媳妇接回来
爷爷 咱家都全球首富了
你还敢包办婚姻这行 少废话
二十年前 要不是你审爷爷救我
你现在连喊爷爷的机会都没有
那您报恩啊
金条城乡台 珠宝城盘送
豪车别墅随您挑
要不您自己取
别拿孙子当谢礼啊
你 你个逆子
行行行 我看看
我又没说不认
这是我未婚妻
审家的大孙女 曼宁
小时候多招人疼
您也说了是小时候
二十年没见
她现在长什么样
有没有对象 您知道吗
所以才让你去
金条 珠宝 车钥匙
早给你备期了
车就在外头等着
你少给我耍花样
我去了人家也不一定肯嫁呀
你说什么
我说您眼光肯定差不了
婚书拿稳了 弄丢了
我要你好看
陆总 您这是去提亲
还是去讨生活
怎么样
像不像一分钱都没有的臭乞丐
有说服力的
老爷子交代
金条 珠宝 车和房
一样都不能少
这些先送进去
后面的
全收回去
全收
我前面一身破衣服
后面金条抬成一排
到底是上门讨饭
还是刚把金库搬空了
陆总
你怎么骑着小破三轮的
就来提亲了
人心莫测
先试探一下
可您这身打扮
审家万一直接退婚
那不就
婚姻大事
得看看真心
不能让钱影响人家的判断
有问题
没有
尊重您的安排
还有
审家公司
已经连续预约半个月了
想争取我们那个
两百亿项目的
首期隔热版订单
资金再不到位
他们恐怕撑不住了
要安排见面吗
是吗
那他们见过我的照片吗
没有
一直是项目不在对接
那就等等
先别回话
先把婚退了
小爷要逍遥自在
干什么的
找人', duration_sec = 158 FROM drama d WHERE e.drama_id = d.id AND d.title = '这次，婚约不让了' AND e.episode_no = 1;
INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) SELECT e.id, 'zh-CN', '[{"startSec": 0.0, "endSec": 2.0, "text": "求求你了 给点饭吃吧"}, {"startSec": 2.0, "endSec": 5.89, "text": "行行好 给口吃的好不好"}, {"startSec": 5.89, "endSec": 10.48, "text": "我给你个鬼啊 滚"}, {"startSec": 10.48, "endSec": 11.48, "text": "去 别过去"}, {"startSec": 11.48, "endSec": 12.48, "text": "怎么了亲爱的"}, {"startSec": 12.48, "endSec": 14.48, "text": "哎呀 那个乞丐是我同桌"}, {"startSec": 14.48, "endSec": 15.48, "text": "以前关系还不错"}, {"startSec": 15.48, "endSec": 16.48, "text": "她要是看见我 肯定找我借钱"}, {"startSec": 16.48, "endSec": 17.48, "text": "赶紧绕道走吧"}, {"startSec": 17.48, "endSec": 21.06, "text": "姑娘 行行好 给点钱买口饭吃吧"}, {"startSec": 21.06, "endSec": 27.34, "text": "谢谢 谢谢好心人"}, {"startSec": 27.34, "endSec": 30.95, "text": "臭小子 今天就去审家"}, {"startSec": 30.95, "endSec": 31.95, "text": "把你媳妇接回来"}, {"startSec": 31.95, "endSec": 33.95, "text": "爷爷 咱家都全球首富了"}, {"startSec": 33.95, "endSec": 35.95, "text": "你还敢包办婚姻这行 少废话"}, {"startSec": 35.95, "endSec": 38.95, "text": "二十年前 要不是你审爷爷救我"}, {"startSec": 38.95, "endSec": 40.95, "text": "你现在连喊爷爷的机会都没有"}, {"startSec": 40.95, "endSec": 41.95, "text": "那您报恩啊"}, {"startSec": 41.95, "endSec": 43.95, "text": "金条城乡台 珠宝城盘送"}, {"startSec": 43.95, "endSec": 45.95, "text": "豪车别墅随您挑"}, {"startSec": 45.95, "endSec": 46.95, "text": "要不您自己取"}, {"startSec": 46.95, "endSec": 47.95, "text": "别拿孙子当谢礼啊"}, {"startSec": 47.95, "endSec": 51.94, "text": "你 你个逆子"}, {"startSec": 51.94, "endSec": 52.94, "text": "行行行 我看看"}, {"startSec": 52.94, "endSec": 53.94, "text": "我又没说不认"}, {"startSec": 53.94, "endSec": 54.94, "text": "这是我未婚妻"}, {"startSec": 54.94, "endSec": 56.94, "text": "审家的大孙女 曼宁"}, {"startSec": 56.94, "endSec": 58.97, "text": "小时候多招人疼"}, {"startSec": 58.97, "endSec": 59.97, "text": "您也说了是小时候"}, {"startSec": 59.97, "endSec": 60.97, "text": "二十年没见"}, {"startSec": 60.97, "endSec": 61.97, "text": "她现在长什么样"}, {"startSec": 61.97, "endSec": 62.97, "text": "有没有对象 您知道吗"}, {"startSec": 62.97, "endSec": 63.97, "text": "所以才让你去"}, {"startSec": 63.97, "endSec": 65.97, "text": "金条 珠宝 车钥匙"}, {"startSec": 65.97, "endSec": 66.97, "text": "早给你备期了"}, {"startSec": 66.97, "endSec": 67.97, "text": "车就在外头等着"}, {"startSec": 67.97, "endSec": 70.29, "text": "你少给我耍花样"}, {"startSec": 70.29, "endSec": 72.29, "text": "我去了人家也不一定肯嫁呀"}, {"startSec": 72.29, "endSec": 73.29, "text": "你说什么"}, {"startSec": 73.29, "endSec": 75.45, "text": "我说您眼光肯定差不了"}, {"startSec": 75.45, "endSec": 77.45, "text": "婚书拿稳了 弄丢了"}, {"startSec": 77.45, "endSec": 78.45, "text": "我要你好看"}, {"startSec": 78.45, "endSec": 81.09, "text": "陆总 您这是去提亲"}, {"startSec": 81.09, "endSec": 84.37, "text": "还是去讨生活"}, {"startSec": 84.37, "endSec": 85.37, "text": "怎么样"}, {"startSec": 85.37, "endSec": 87.37, "text": "像不像一分钱都没有的臭乞丐"}, {"startSec": 87.37, "endSec": 93.14, "text": "有说服力的"}, {"startSec": 93.14, "endSec": 94.14, "text": "老爷子交代"}, {"startSec": 94.14, "endSec": 96.14, "text": "金条 珠宝 车和房"}, {"startSec": 96.14, "endSec": 97.14, "text": "一样都不能少"}, {"startSec": 97.14, "endSec": 98.14, "text": "这些先送进去"}, {"startSec": 98.14, "endSec": 99.14, "text": "后面的"}, {"startSec": 99.14, "endSec": 100.14, "text": "全收回去"}, {"startSec": 100.14, "endSec": 101.18, "text": "全收"}, {"startSec": 101.18, "endSec": 102.18, "text": "我前面一身破衣服"}, {"startSec": 102.18, "endSec": 104.18, "text": "后面金条抬成一排"}, {"startSec": 104.18, "endSec": 105.18, "text": "到底是上门讨饭"}, {"startSec": 105.18, "endSec": 108.97, "text": "还是刚把金库搬空了"}, {"startSec": 108.97, "endSec": 109.97, "text": "陆总"}, {"startSec": 109.97, "endSec": 110.97, "text": "你怎么骑着小破三轮的"}, {"startSec": 110.97, "endSec": 112.77, "text": "就来提亲了"}, {"startSec": 112.77, "endSec": 113.77, "text": "人心莫测"}, {"startSec": 113.77, "endSec": 114.77, "text": "先试探一下"}, {"startSec": 114.77, "endSec": 116.77, "text": "可您这身打扮"}, {"startSec": 116.77, "endSec": 117.77, "text": "审家万一直接退婚"}, {"startSec": 117.77, "endSec": 118.77, "text": "那不就"}, {"startSec": 118.77, "endSec": 123.14, "text": "婚姻大事"}, {"startSec": 123.14, "endSec": 124.14, "text": "得看看真心"}, {"startSec": 124.14, "endSec": 126.2, "text": "不能让钱影响人家的判断"}, {"startSec": 126.2, "endSec": 127.71, "text": "有问题"}, {"startSec": 127.71, "endSec": 128.71, "text": "没有"}, {"startSec": 128.71, "endSec": 129.71, "text": "尊重您的安排"}, {"startSec": 129.71, "endSec": 130.71, "text": "还有"}, {"startSec": 130.71, "endSec": 131.71, "text": "审家公司"}, {"startSec": 131.71, "endSec": 133.71, "text": "已经连续预约半个月了"}, {"startSec": 133.71, "endSec": 134.71, "text": "想争取我们那个"}, {"startSec": 134.71, "endSec": 135.71, "text": "两百亿项目的"}, {"startSec": 135.71, "endSec": 136.71, "text": "首期隔热版订单"}, {"startSec": 136.71, "endSec": 137.71, "text": "资金再不到位"}, {"startSec": 137.71, "endSec": 138.71, "text": "他们恐怕撑不住了"}, {"startSec": 138.71, "endSec": 139.71, "text": "要安排见面吗"}, {"startSec": 139.71, "endSec": 141.06, "text": "是吗"}, {"startSec": 141.06, "endSec": 143.06, "text": "那他们见过我的照片吗"}, {"startSec": 143.06, "endSec": 144.06, "text": "没有"}, {"startSec": 144.06, "endSec": 145.06, "text": "一直是项目不在对接"}, {"startSec": 145.06, "endSec": 146.06, "text": "那就等等"}, {"startSec": 146.06, "endSec": 147.06, "text": "先别回话"}, {"startSec": 147.06, "endSec": 149.64, "text": "先把婚退了"}, {"startSec": 149.64, "endSec": 151.64, "text": "小爷要逍遥自在"}, {"startSec": 151.64, "endSec": 156.54, "text": "干什么的"}, {"startSec": 156.54, "endSec": 157.54, "text": "找人"}]', CURRENT_TIMESTAMP FROM episode e JOIN drama d ON e.drama_id = d.id WHERE d.title = '这次，婚约不让了' AND e.episode_no = 1 ON CONFLICT (episode_id, lang) DO UPDATE SET cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;

-- 《这次，婚约不让了》第 2 集（46 句，144s）
UPDATE episode e SET script_text = '这里没有盛饭,去别处问。
不找饭,找媳妇。
我看你是找打,走走走。
说话就说话,怎么还上手了?
你走不走?
怎么了?
二小姐,一个臭药饭的,非说来找媳妇。
我爷爷姓陆,让我来找沈爷爷。
这上面有两位老人的签名。
还真是爷爷的自己。
先进来吧,我去叫我爸。
二小姐,夫人要是问起来。
我带进来的,我跟他解释。
谢谢啊,你们家这门,任衣服比任人快。
志义,什么人你都往家里领。
妈,他带着有爷爷自己的婚书来找媳妇。
你爷爷是老陆。
对,他让我过来把当年的婚事办了。
多少年的事了,怎么还找来了?
谁找来了?
你爷爷以前给你订的那个亲,人来了。
什么?
你就是沈万宁,正好咱俩聊聊婚。
谁跟你有婚事,你也不看看自己什么样。
嫌弃啊,那好办,婚书拿来,咱们当面。
出去,别站在我家院子里丢人。
姐,人是爷爷请来的,有话好好说。
这里轮得到你说话,我让你滚,你听不见是不是?
不用谢,小爷天生爱助人为乐。
你敢踢坏我的车?
你刚才冲着人开的。
我就是吓唬吓唬你,谁让你不躲开,撞到你也是活该。
他也站在这儿,你看不见。
谁让他往你旁边凑,有没有磕着?
你这孩子跟这种人治什么气?
差点将小爷撞飞了,一声道歉都没有。
你不是好好站着吗?
行了,我别吵了。
反正我不嫁,你们要让我嫁给他,我宁愿去死。
不嫁,妈怎么舍得让你受这个罪?
之余,这门婚事,你替你姐姐应下来。
爸!
你也是沈家的女儿,嫁谁不是嫁?
可婚书上面说的是姐姐,
你姐姐现在正忙着公司的事,哪有功夫结婚?
家里养你这么大,该你分担一点了。', duration_sec = 144 FROM drama d WHERE e.drama_id = d.id AND d.title = '这次，婚约不让了' AND e.episode_no = 2;
INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) SELECT e.id, 'zh-CN', '[{"startSec": 0.59, "endSec": 2.59, "text": "这里没有盛饭,去别处问。"}, {"startSec": 2.59, "endSec": 5.71, "text": "不找饭,找媳妇。"}, {"startSec": 5.71, "endSec": 7.81, "text": "我看你是找打,走走走。"}, {"startSec": 7.81, "endSec": 9.81, "text": "说话就说话,怎么还上手了?"}, {"startSec": 9.81, "endSec": 10.81, "text": "你走不走?"}, {"startSec": 10.81, "endSec": 12.93, "text": "怎么了?"}, {"startSec": 12.93, "endSec": 17.02, "text": "二小姐,一个臭药饭的,非说来找媳妇。"}, {"startSec": 17.02, "endSec": 20.24, "text": "我爷爷姓陆,让我来找沈爷爷。"}, {"startSec": 20.24, "endSec": 22.24, "text": "这上面有两位老人的签名。"}, {"startSec": 22.24, "endSec": 28.3, "text": "还真是爷爷的自己。"}, {"startSec": 28.3, "endSec": 31.42, "text": "先进来吧,我去叫我爸。"}, {"startSec": 31.42, "endSec": 33.42, "text": "二小姐,夫人要是问起来。"}, {"startSec": 33.42, "endSec": 35.42, "text": "我带进来的,我跟他解释。"}, {"startSec": 35.42, "endSec": 39.48, "text": "谢谢啊,你们家这门,任衣服比任人快。"}, {"startSec": 39.48, "endSec": 45.07, "text": "志义,什么人你都往家里领。"}, {"startSec": 45.07, "endSec": 48.07, "text": "妈,他带着有爷爷自己的婚书来找媳妇。"}, {"startSec": 48.07, "endSec": 54.14, "text": "你爷爷是老陆。"}, {"startSec": 54.14, "endSec": 56.14, "text": "对,他让我过来把当年的婚事办了。"}, {"startSec": 56.14, "endSec": 60.51, "text": "多少年的事了,怎么还找来了?"}, {"startSec": 60.51, "endSec": 62.51, "text": "谁找来了?"}, {"startSec": 62.51, "endSec": 66.38, "text": "你爷爷以前给你订的那个亲,人来了。"}, {"startSec": 66.38, "endSec": 67.38, "text": "什么?"}, {"startSec": 67.38, "endSec": 71.27, "text": "你就是沈万宁,正好咱俩聊聊婚。"}, {"startSec": 71.27, "endSec": 74.53, "text": "谁跟你有婚事,你也不看看自己什么样。"}, {"startSec": 74.53, "endSec": 78.82, "text": "嫌弃啊,那好办,婚书拿来,咱们当面。"}, {"startSec": 78.82, "endSec": 81.82, "text": "出去,别站在我家院子里丢人。"}, {"startSec": 81.82, "endSec": 84.82, "text": "姐,人是爷爷请来的,有话好好说。"}, {"startSec": 84.82, "endSec": 89.23, "text": "这里轮得到你说话,我让你滚,你听不见是不是?"}, {"startSec": 89.23, "endSec": 95.08, "text": "不用谢,小爷天生爱助人为乐。"}, {"startSec": 95.08, "endSec": 100.4, "text": "你敢踢坏我的车?"}, {"startSec": 100.4, "endSec": 103.74, "text": "你刚才冲着人开的。"}, {"startSec": 103.74, "endSec": 106.74, "text": "我就是吓唬吓唬你,谁让你不躲开,撞到你也是活该。"}, {"startSec": 106.74, "endSec": 108.74, "text": "他也站在这儿,你看不见。"}, {"startSec": 108.74, "endSec": 110.74, "text": "谁让他往你旁边凑,有没有磕着?"}, {"startSec": 110.74, "endSec": 113.74, "text": "你这孩子跟这种人治什么气?"}, {"startSec": 113.74, "endSec": 118.27, "text": "差点将小爷撞飞了,一声道歉都没有。"}, {"startSec": 118.27, "endSec": 119.27, "text": "你不是好好站着吗?"}, {"startSec": 119.27, "endSec": 121.27, "text": "行了,我别吵了。"}, {"startSec": 121.27, "endSec": 124.27, "text": "反正我不嫁,你们要让我嫁给他,我宁愿去死。"}, {"startSec": 124.27, "endSec": 127.27, "text": "不嫁,妈怎么舍得让你受这个罪?"}, {"startSec": 127.27, "endSec": 131.27, "text": "之余,这门婚事,你替你姐姐应下来。"}, {"startSec": 131.27, "endSec": 132.27, "text": "爸!"}, {"startSec": 132.27, "endSec": 135.5, "text": "你也是沈家的女儿,嫁谁不是嫁?"}, {"startSec": 135.5, "endSec": 137.5, "text": "可婚书上面说的是姐姐,"}, {"startSec": 137.5, "endSec": 140.5, "text": "你姐姐现在正忙着公司的事,哪有功夫结婚?"}, {"startSec": 140.5, "endSec": 143.5, "text": "家里养你这么大,该你分担一点了。"}]', CURRENT_TIMESTAMP FROM episode e JOIN drama d ON e.drama_id = d.id WHERE d.title = '这次，婚约不让了' AND e.episode_no = 2 ON CONFLICT (episode_id, lang) DO UPDATE SET cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;

-- 《这次，婚约不让了》第 3 集（98 句，153s）
UPDATE episode e SET script_text = '就是,你不是总说想搬出去吗?
嫁了人,不就能搬了?
所以姐姐不愿意,就一定得是我。
你现在连我的话也不听了?
我只是想问一句,
为什么没人问我愿不愿意?
你有什么不愿意的?
她条件差点,你陪她过日子,
难道还能饿着你?
别什么都跟你姐姐争。
我没有跟她争过。
那就把婚书接着,
站在这儿摆脸色给谁看?
宋叔,
我们家的事,你少管。
刚才开车撞人,
你们说是吓唬。
现在她问自己嫁给谁,
你们又嫌她不听话。
大的舍不得,
小的就随你们摆布。
我们答应把女儿嫁给你,
已经够给你面子了,
你还想怎么样?
您这面子,留着自己用。
你要是不愿意,
今天这婚,谁也逼不了你。
装什么英雄,
你不就是来娶媳妇儿的吗?
现在给你一个,你还挑上了?
除了她,
我们家没人会嫁给你,
你到底要不要?
我问她。
你不用为了帮我,
把自己的婚事打进去了。
还替她考虑上了,
一个没人要,一个没饭吃,
你俩倒是般配。
你不嫁就不嫁,
嘴这么闲,
去把车修了。
你!
行了,
婚约我们认,
只一嫁给你,
该旅行的,
我们家也旅行了。
她还没答应。
我们做父母的答应了,
还不够,
我答应,
但不是因为他们让我替,
我想先跟你相处,
认认真正的了解你。
行,
相处不来,
你随时反悔。
她能反悔,
你可别再回来找我。
放心,
这话我记着。
既然说好了,
之意,
去收拾东西,
今天就跟她走。
今天?
怎么?
还要挑个好日子?
她都找上门了,
你爷爷那边,
我们会说。
我们刚说先相处,
您就急着把人往外送。
你来娶媳妇,
连个住的地方都没准备。
妈,
你这不是难为她吗?
她自己晚上睡哪座桥底下,
还没定呢?
她今天来是客人,
不能这么说,
你还护上了?
那你养她,
先让她住客房。
我的事,
我自己会安排。
不行,
家里不住来路不明的人。
婚书是您认的,
女儿是您要嫁的,
到了要住一晚的时候,
就成来路不明了。
什么叫还没回复?
预约了半个月,
连个见面的时间都没有。
资料是你整理的吧,
到底怎么写的?', duration_sec = 153 FROM drama d WHERE e.drama_id = d.id AND d.title = '这次，婚约不让了' AND e.episode_no = 3;
INSERT INTO episode_subtitle (episode_id, lang, cues_json, updated_at) SELECT e.id, 'zh-CN', '[{"startSec": 0.14, "endSec": 2.74, "text": "就是,你不是总说想搬出去吗?"}, {"startSec": 2.74, "endSec": 5.51, "text": "嫁了人,不就能搬了?"}, {"startSec": 5.51, "endSec": 8.11, "text": "所以姐姐不愿意,就一定得是我。"}, {"startSec": 8.11, "endSec": 10.11, "text": "你现在连我的话也不听了?"}, {"startSec": 10.11, "endSec": 11.91, "text": "我只是想问一句,"}, {"startSec": 11.91, "endSec": 13.71, "text": "为什么没人问我愿不愿意?"}, {"startSec": 13.71, "endSec": 15.11, "text": "你有什么不愿意的?"}, {"startSec": 15.11, "endSec": 17.71, "text": "她条件差点,你陪她过日子,"}, {"startSec": 17.71, "endSec": 19.11, "text": "难道还能饿着你?"}, {"startSec": 19.11, "endSec": 20.31, "text": "别什么都跟你姐姐争。"}, {"startSec": 20.31, "endSec": 22.1, "text": "我没有跟她争过。"}, {"startSec": 22.1, "endSec": 23.5, "text": "那就把婚书接着,"}, {"startSec": 23.5, "endSec": 26.05, "text": "站在这儿摆脸色给谁看?"}, {"startSec": 26.05, "endSec": 27.5, "text": "宋叔,"}, {"startSec": 27.5, "endSec": 31.78, "text": "我们家的事,你少管。"}, {"startSec": 31.78, "endSec": 33.18, "text": "刚才开车撞人,"}, {"startSec": 33.18, "endSec": 34.58, "text": "你们说是吓唬。"}, {"startSec": 34.58, "endSec": 36.38, "text": "现在她问自己嫁给谁,"}, {"startSec": 36.38, "endSec": 37.98, "text": "你们又嫌她不听话。"}, {"startSec": 37.98, "endSec": 39.38, "text": "大的舍不得,"}, {"startSec": 39.38, "endSec": 40.98, "text": "小的就随你们摆布。"}, {"startSec": 40.98, "endSec": 43.67, "text": "我们答应把女儿嫁给你,"}, {"startSec": 43.67, "endSec": 45.07, "text": "已经够给你面子了,"}, {"startSec": 45.07, "endSec": 46.89, "text": "你还想怎么样?"}, {"startSec": 46.89, "endSec": 49.63, "text": "您这面子,留着自己用。"}, {"startSec": 49.63, "endSec": 50.83, "text": "你要是不愿意,"}, {"startSec": 50.83, "endSec": 53.03, "text": "今天这婚,谁也逼不了你。"}, {"startSec": 53.03, "endSec": 56.31, "text": "装什么英雄,"}, {"startSec": 56.31, "endSec": 57.91, "text": "你不就是来娶媳妇儿的吗?"}, {"startSec": 57.91, "endSec": 59.91, "text": "现在给你一个,你还挑上了?"}, {"startSec": 59.91, "endSec": 60.71, "text": "除了她,"}, {"startSec": 60.71, "endSec": 61.91, "text": "我们家没人会嫁给你,"}, {"startSec": 61.91, "endSec": 63.11, "text": "你到底要不要?"}, {"startSec": 63.11, "endSec": 65.62, "text": "我问她。"}, {"startSec": 65.62, "endSec": 66.82, "text": "你不用为了帮我,"}, {"startSec": 66.82, "endSec": 68.85, "text": "把自己的婚事打进去了。"}, {"startSec": 68.85, "endSec": 70.25, "text": "还替她考虑上了,"}, {"startSec": 70.25, "endSec": 72.05, "text": "一个没人要,一个没饭吃,"}, {"startSec": 72.05, "endSec": 73.25, "text": "你俩倒是般配。"}, {"startSec": 73.25, "endSec": 74.45, "text": "你不嫁就不嫁,"}, {"startSec": 74.45, "endSec": 75.45, "text": "嘴这么闲,"}, {"startSec": 75.45, "endSec": 76.45, "text": "去把车修了。"}, {"startSec": 76.45, "endSec": 76.85, "text": "你!"}, {"startSec": 76.85, "endSec": 77.65, "text": "行了,"}, {"startSec": 77.65, "endSec": 79.05, "text": "婚约我们认,"}, {"startSec": 79.05, "endSec": 80.25, "text": "只一嫁给你,"}, {"startSec": 80.25, "endSec": 81.05, "text": "该旅行的,"}, {"startSec": 81.05, "endSec": 82.45, "text": "我们家也旅行了。"}, {"startSec": 82.45, "endSec": 84.2, "text": "她还没答应。"}, {"startSec": 84.2, "endSec": 85.8, "text": "我们做父母的答应了,"}, {"startSec": 85.8, "endSec": 86.8, "text": "还不够,"}, {"startSec": 86.8, "endSec": 87.8, "text": "我答应,"}, {"startSec": 87.8, "endSec": 89.6, "text": "但不是因为他们让我替,"}, {"startSec": 89.6, "endSec": 91.0, "text": "我想先跟你相处,"}, {"startSec": 91.0, "endSec": 92.8, "text": "认认真正的了解你。"}, {"startSec": 92.8, "endSec": 94.18, "text": "行,"}, {"startSec": 94.18, "endSec": 95.18, "text": "相处不来,"}, {"startSec": 95.18, "endSec": 96.18, "text": "你随时反悔。"}, {"startSec": 96.38, "endSec": 97.25, "text": "她能反悔,"}, {"startSec": 97.25, "endSec": 100.01, "text": "你可别再回来找我。"}, {"startSec": 100.01, "endSec": 101.01, "text": "放心,"}, {"startSec": 101.01, "endSec": 102.79, "text": "这话我记着。"}, {"startSec": 102.79, "endSec": 103.99, "text": "既然说好了,"}, {"startSec": 103.99, "endSec": 104.59, "text": "之意,"}, {"startSec": 104.59, "endSec": 105.49, "text": "去收拾东西,"}, {"startSec": 105.49, "endSec": 107.57, "text": "今天就跟她走。"}, {"startSec": 107.57, "endSec": 109.64, "text": "今天?"}, {"startSec": 109.64, "endSec": 110.34, "text": "怎么?"}, {"startSec": 110.34, "endSec": 111.74, "text": "还要挑个好日子?"}, {"startSec": 111.74, "endSec": 112.94, "text": "她都找上门了,"}, {"startSec": 112.94, "endSec": 113.84, "text": "你爷爷那边,"}, {"startSec": 113.84, "endSec": 114.84, "text": "我们会说。"}, {"startSec": 114.84, "endSec": 116.34, "text": "我们刚说先相处,"}, {"startSec": 116.34, "endSec": 117.74, "text": "您就急着把人往外送。"}, {"startSec": 117.74, "endSec": 118.94, "text": "你来娶媳妇,"}, {"startSec": 118.94, "endSec": 120.74, "text": "连个住的地方都没准备。"}, {"startSec": 120.74, "endSec": 121.54, "text": "妈,"}, {"startSec": 121.54, "endSec": 123.04, "text": "你这不是难为她吗?"}, {"startSec": 123.04, "endSec": 124.84, "text": "她自己晚上睡哪座桥底下,"}, {"startSec": 124.84, "endSec": 125.94, "text": "还没定呢?"}, {"startSec": 125.94, "endSec": 127.14, "text": "她今天来是客人,"}, {"startSec": 127.14, "endSec": 128.04, "text": "不能这么说,"}, {"startSec": 128.14, "endSec": 129.24, "text": "你还护上了?"}, {"startSec": 129.24, "endSec": 130.44, "text": "那你养她,"}, {"startSec": 130.44, "endSec": 131.94, "text": "先让她住客房。"}, {"startSec": 131.94, "endSec": 132.74, "text": "我的事,"}, {"startSec": 132.74, "endSec": 134.14, "text": "我自己会安排。"}, {"startSec": 134.14, "endSec": 135.14, "text": "不行,"}, {"startSec": 135.14, "endSec": 137.04, "text": "家里不住来路不明的人。"}, {"startSec": 137.04, "endSec": 138.54, "text": "婚书是您认的,"}, {"startSec": 138.54, "endSec": 140.14, "text": "女儿是您要嫁的,"}, {"startSec": 140.14, "endSec": 141.84, "text": "到了要住一晚的时候,"}, {"startSec": 141.84, "endSec": 146.41, "text": "就成来路不明了。"}, {"startSec": 146.41, "endSec": 148.01, "text": "什么叫还没回复?"}, {"startSec": 148.01, "endSec": 148.91, "text": "预约了半个月,"}, {"startSec": 148.91, "endSec": 150.71, "text": "连个见面的时间都没有。"}, {"startSec": 150.71, "endSec": 151.91, "text": "资料是你整理的吧,"}, {"startSec": 151.91, "endSec": 152.91, "text": "到底怎么写的?"}]', CURRENT_TIMESTAMP FROM episode e JOIN drama d ON e.drama_id = d.id WHERE d.title = '这次，婚约不让了' AND e.episode_no = 3 ON CONFLICT (episode_id, lang) DO UPDATE SET cues_json = EXCLUDED.cues_json, updated_at = CURRENT_TIMESTAMP;

<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/distillation/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 증류

모델 증류는 (대개 더 작은) 학생 모델이 (대개 더 큰) 교사 모델 또는 여러 교사 모델의 동작을 모방하도록 학습하는 것을 말합니다. 모델을 **더 빠르고 저렴하고 가볍게** 만들 때 흔히 사용합니다.

## Cross Encoder 지식 증류

목표는 같은 입력 쌍(대개 쿼리-답변 쌍)에 대한 학생 로짓(원시 모델 출력이라고도 함)과 교사 로짓의 차이를 최소화하는 것입니다.

![](https://github.com/huggingface/sentence-transformers/raw/main/docs/img/msmarco-training-ce-distillation.png)

다음은 [Hostätter et al.](https://huggingface.co/papers/2010.02666)이 미리 계산한 로짓을 사용하는 학습 스크립트 두 개입니다. 이들은 MS MARCO 데이터세트용으로 (대형) 모델 3개의 앙상블을 학습하고 다양한 (쿼리, 단락) 쌍(포지티브 50%, 네거티브 50%)의 점수를 예측했습니다.

- **[train_cross_encoder_kd_mse.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/distillation/train_cross_encoder_kd_mse.py)**
    이 예제에서는 작고 빠른 모델로 지식 증류를 사용해 교사 앙상블의 로짓 점수를 학습합니다. 이렇게 하면 18배 더 빠르면서도 대형 모델에 견줄 만한 성능을 얻습니다.

    [`MSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.MSELoss)를 사용해 (쿼리, 답변) 쌍에 대해 예측한 학생 로짓과 미리 계산된 교사 로짓 사이의 거리를 최소화합니다.

- **[train_cross_encoder_kd_margin_mse.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/distillation/train_cross_encoder_kd_margin_mse.py)**
    이전 스크립트와 같은 구성이지만, 앞에서 언급한 [Hostätter et al.](https://huggingface.co/papers/2010.02666)에서 사용한 [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.MarginMSELoss)를 사용합니다.

    [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.MarginMSELoss)는 (쿼리, 답변) 쌍과 미리 계산된 로짓이 아니라, (query, correct_answer, incorrect_answer) 트리플렛과 `teacher.predict([query, correct_answer]) - teacher.predict([query, incorrect_answer])`에 해당하는 미리 계산된 로짓으로 동작합니다. 간단히 말해 이 미리 계산된 로짓은 (query, correct_answer)와 (query, incorrect_answer)의 *차이*입니다.


## 추론

[tomaarsen/reranker-MiniLM-L12-H384-margin-mse](https://huggingface.co/tomaarsen/reranker-MiniLM-L12-H384-margin-mse) 모델은 두 번째 스크립트로 학습했습니다. 직접 모델을 증류하기 전에 모델을 사용해 보고 싶다면 다음 스크립트를 자유롭게 사용하세요.

```python
from sentence_transformers import CrossEncoder

# Download from the 🤗 Hub
model = CrossEncoder("tomaarsen/reranker-modernbert-base-msmarco-margin-mse")
# Get scores for pairs of texts
pairs = [
    ["where is joplin airport", "Scott Joplin is important both as a composer for bringing ragtime to the concert hall, setting the stage (literally) for the rise of jazz; and as an early advocate for civil rights and education among American blacks. Joplin is a hero, and a national treasure of the United States."],
    ["where is joplin airport", "Flights from Jos to Abuja will get you to this shimmering Nigerian capital within approximately 19 hours. Flights depart from Yakubu Gowon Airport/ Jos Airport (JOS) and arrive at Nnamdi Azikiwe International Airport (ABV). Arik Air is the main airline flying the Jos to Abuja route."],
    ["where is joplin airport", "Janis Joplin returned to the music scene, knowing it was her destiny, in 1966. A friend, Travis Rivers, recruited her to audition for the psychedelic band, Big Brother and the Holding Company, based in San Francisco. The band was quite big in San Francisco at the time, and Joplin landed the gig."],
    ["where is joplin airport", "Joplin Regional Airport. Joplin Regional Airport (IATA: JLN, ICAO: KJLN, FAA LID: JLN) is a city-owned airport four miles north of Joplin, in Jasper County, Missouri. It has airline service subsidized by the Essential Air Service program. Airline flights and general aviation are in separate terminals."],
    ["where is joplin airport", 'Trolley and rail lines made Joplin the hub of southwest Missouri. As the center of the "Tri-state district", it soon became the lead- and zinc-mining capital of the world. As a result of extensive surface and deep mining, Joplin is dotted with open-pit mines and mine shafts.'],
]
scores = model.predict(pairs)
print(scores)
# [0.00410349 0.03430534 0.5108879  0.999984   0.91639173]

# Or rank different texts based on similarity to a single text
ranks = model.rank(
    "where is joplin airport",
    [
        "Scott Joplin is important both as a composer for bringing ragtime to the concert hall, setting the stage (literally) for the rise of jazz; and as an early advocate for civil rights and education among American blacks. Joplin is a hero, and a national treasure of the United States.",
        "Flights from Jos to Abuja will get you to this shimmering Nigerian capital within approximately 19 hours. Flights depart from Yakubu Gowon Airport/ Jos Airport (JOS) and arrive at Nnamdi Azikiwe International Airport (ABV). Arik Air is the main airline flying the Jos to Abuja route.",
        "Janis Joplin returned to the music scene, knowing it was her destiny, in 1966. A friend, Travis Rivers, recruited her to audition for the psychedelic band, Big Brother and the Holding Company, based in San Francisco. The band was quite big in San Francisco at the time, and Joplin landed the gig.",
        "Joplin Regional Airport. Joplin Regional Airport (IATA: JLN, ICAO: KJLN, FAA LID: JLN) is a city-owned airport four miles north of Joplin, in Jasper County, Missouri. It has airline service subsidized by the Essential Air Service program. Airline flights and general aviation are in separate terminals.",
        'Trolley and rail lines made Joplin the hub of southwest Missouri. As the center of the "Tri-state district", it soon became the lead- and zinc-mining capital of the world. As a result of extensive surface and deep mining, Joplin is dotted with open-pit mines and mine shafts.',
    ],
)
print(ranks)
# [
#     {"corpus_id": 3, "score": 0.999984},
#     {"corpus_id": 4, "score": 0.91639173},
#     {"corpus_id": 2, "score": 0.5108879},
#     {"corpus_id": 1, "score": 0.03430534},
#     {"corpus_id": 0, "score": 0.004103488},
# ]
```

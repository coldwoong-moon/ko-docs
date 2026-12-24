<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/vecsets/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 벡터 집합 임베딩

Redis 벡터 집합으로 임베딩을 인덱싱하고 쿼리하기

Redis [벡터 집합](../../data-types/vector-sets/index.md)을 사용하면
각각 자체 벡터가 연결된 고유한 키의 집합을 저장할 수 있습니다.
그런 다음 저장된 벡터와 지정한 쿼리 벡터 사이의 유사도에 따라 집합에서
키를 가져올 수 있습니다.

벡터 집합을 사용하여 모든 유형의 숫자 벡터를 저장할 수 있지만, 특히
텍스트 임베딩 벡터와 함께 동작하도록 최적화되어 있습니다(텍스트 임베딩에 대한
자세한 내용은 [AI를 위한 Redis](../../ai/index.md) 참고).
아래 예제는
[`sentence-transformers`](https://pypi.org/project/sentence-transformers/)
라이브러리를 사용하여 벡터 임베딩을 생성한 다음 `redis-py`에서
벡터 집합을 사용하여 저장하고 가져오는 방법을 보여 줍니다.

## 초기화

먼저 다음 명령으로 `redis-py`의 프리뷰 버전을
설치합니다.

```bash
pip install redis==6.0.0b2
```

`sentence-transformers`도 설치합니다.

```bash
pip install sentence-transformers
```

새 Python 파일에서 필요한 클래스를 가져옵니다.

```python
from sentence_transformers import SentenceTransformer

import redis
import numpy as np
```

기초: 벡터 집합, 임베딩, Redis 작업에 필요한 라이브러리 가져오기

이 가져오기 중 첫 번째는 텍스트 부분에서 임베딩을 생성하는
`SentenceTransformer` 클래스입니다.
이 예제는 임베딩에
[`all-MiniLM-L6-v2`](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2)
모델을 사용하는 `SentenceTransformer` 인스턴스를 사용합니다. 이 모델은 입력
텍스트의 길이와 관계없이 384차원 벡터를 생성하지만, 입력이 256토큰으로
잘린다는 점에 유의하세요(토큰이 원본 텍스트와 어떻게 관련되는지에 대한 자세한 내용은
[Hugging Face](https://huggingface.co/) 문서의
[Word piece 토큰화](https://huggingface.co/learn/nlp-course/en/chapter6/6)
참고).

```python
model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
```

기초: 텍스트에서 벡터 임베딩을 생성하도록 SentenceTransformer 모델 초기화하기

## 데이터 만들기

예제 데이터는 유명인에 대한 간단한 설명이 담긴
딕셔너리에 들어 있습니다.

```python
peopleData = {
    "Marie Curie": {
        "born": 1867, "died": 1934,
        "description": """
        Polish-French chemist and physicist. The only person ever to win
        two Nobel prizes for two different sciences.
        """
    },
    "Linus Pauling": {
        "born": 1901, "died": 1994,
        "description": """
        American chemist and peace activist. One of only two people to win two
        Nobel prizes in different fields (chemistry and peace).
        """
    },
    "Freddie Mercury": {
        "born": 1946, "died": 1991,
        "description": """
        British musician, best known as the lead singer of the rock band
        Queen.
        """
    },
    "Marie Fredriksson": {
        "born": 1958, "died": 2019,
        "description": """
        Swedish multi-instrumentalist, mainly known as the lead singer and
        keyboardist of the band Roxette.
        """
    },
    "Paul Erdos": {
        "born": 1913, "died": 1996,
        "description": """
        Hungarian mathematician, known for his eccentric personality almost
        as much as his contributions to many different fields of mathematics.
        """
    },
    "Maryam Mirzakhani": {
        "born": 1977, "died": 2017,
        "description": """
        Iranian mathematician. The first woman ever to win the Fields medal
        for her contributions to mathematics.
        """
    },
    "Masako Natsume": {
        "born": 1957, "died": 1985,
        "description": """
        Japanese actress. She was very famous in Japan but was primarily
        known elsewhere in the world for her portrayal of Tripitaka in the
        TV series Monkey.
        """
    },
    "Chaim Topol": {
        "born": 1935, "died": 2023,
        "description": """
        Israeli actor and singer, usually credited simply as 'Topol'. He was
        best known for his many appearances as Tevye in the musical Fiddler
        on the Roof.
        """
    }
}
```

기초: 벡터 임베딩과 저장에 사용할 텍스트 설명이 있는 샘플 데이터 정의하기

## 벡터 집합에 데이터 추가하기

다음 단계는 Redis에 연결하고 새 벡터 집합에 데이터를 추가하는 것입니다.

아래 코드는 딕셔너리의
[`items()`](https://docs.python.org/3/library/stdtypes.html#dict.items)
뷰를 사용하여 모든 키-값 쌍을 순회하고 해당하는 요소를
`famousPeople`이라는 벡터 집합에 추가합니다.

`SentenceTransformer`의
[`encode()`](https://sbert.net/docs/package_reference/sentence_transformer/SentenceTransformer.html#sentence_transformers.SentenceTransformer.encode)
메서드를 사용하여 임베딩을 `float32` 값의 배열로 생성합니다.
`tobytes()` 메서드는 배열을 바이트 문자열로 변환하며, 이를
[`vadd()`](https://redis.io/docs/latest/commands/vadd/) 명령에 전달하여 임베딩을 설정할 수 있습니다.
`vadd()`는 `float` 값의 목록을 받아 벡터를 설정할 수도 있지만,
바이트 문자열 형식이 더 간결하고 전송 시간을 약간 절약합니다.
나중에 [`vemb()`](https://redis.io/docs/latest/commands/vemb/)를 사용하여 임베딩을 가져오면
원래의 바이트 문자열이 아니라 배열로 벡터를 반환합니다(이는
[해시 벡터 인덱싱](../../ai/search-and-query/vectors/index.md)에서 바이트 문자열이
동작하는 방식과 다르다는 점에 유의하세요).

`vadd()` 호출은 원본 딕셔너리의 `born`과 `died` 값도 속성 데이터로
추가합니다. 쿼리 중에 또는 [`vgetattr()`](https://redis.io/docs/latest/commands/vgetattr/) 메서드를
사용하여 이 데이터에 접근할 수 있습니다.

```python
r = redis.Redis(decode_responses=True)

for name, details in peopleData.items():
    emb = model.encode(details["description"]).astype(np.float32).tobytes()

    r.vset().vadd(
        "famousPeople",
        emb,
        name,
        attributes={
            "born": details["born"],
            "died": details["died"]
        }
    )
```

기초: VADD 명령을 사용하여 벡터 집합에 벡터 임베딩과 속성 추가하기

## 벡터 집합 쿼리하기

이제 집합의 데이터를 쿼리할 수 있습니다. 기본적인 방식은
`encode()` 메서드를 사용하여 쿼리 텍스트에 대한 또 다른 임베딩 벡터를 생성하는 것입니다.
(집합에 요소를 추가할 때 사용한 것과 같은 메서드입니다.) 그런 다음
쿼리 벡터를 [`vsim()`](https://redis.io/docs/latest/commands/vsim/)에 전달하여 쿼리와의 유사도
순으로 순위가 매겨진 집합의 요소를 반환합니다.

먼저 "actors"에 대한 간단한 쿼리로 시작합니다.

```python
query_value = "actors"

actors_results = r.vset().vsim(
    "famousPeople",
    model.encode(query_value).astype(np.float32).tobytes(),
)

print(f"'actors': {actors_results}")
```

벡터 유사도 검색: VSIM 명령을 사용하여 벡터 집합에서 의미상 유사한 항목 찾기

이 쿼리는 다음과 같은 요소 목록을 반환합니다(알아보기 쉽게 형식을 약간 조정했습니다).

```
'actors': ['Masako Natsume', 'Chaim Topol', 'Linus Pauling',
'Marie Fredriksson', 'Maryam Mirzakhani', 'Marie Curie',
'Freddie Mercury', 'Paul Erdos']
```

목록의 처음 두 사람은 예상대로 두 배우이지만, Linus Pauling 이후의 사람 중
연기로 특별히 잘 알려진 사람은 없습니다(그리고 짧은 설명 텍스트에도
그에 대한 정보가 전혀 없습니다).
현재 상태에서는 검색이 임베딩 모델에 담긴 정보를 바탕으로 집합의
모든 요소에 순위를 매기려고 합니다.
`vsim()`의 `count` 매개변수를 사용하여 요소 목록을 가장 관련성 높은
몇 개의 항목으로만 제한할 수 있습니다.

```python
query_value = "actors"

two_actors_results = r.vset().vsim(
    "famousPeople",
    model.encode(query_value).astype(np.float32).tobytes(),
    count=2
)

print(f"'actors (2)': {two_actors_results}")
# >>> 'actors (2)': ['Masako Natsume', 'Chaim Topol']
```

제한이 있는 벡터 유사도 검색: count 매개변수를 사용하여 가장 유사한 상위 K개 항목으로 결과 제한하기

단순한 텍스트 검색 대신 텍스트 임베딩을 사용하는 이유는 임베딩이
의미 정보를 나타내기 때문입니다. 이를 통해 텍스트가 다르더라도 비슷한
의미를 가진 요소를 쿼리로 찾을 수 있습니다. 예를 들어 "entertainer"라는 단어는
어떤 설명에도 나타나지 않지만, 이를 쿼리로 사용하면 배우와 음악가가 결과
목록에서 가장 높은 순위를 차지합니다.

```python
query_value = "entertainer"

entertainer_results = r.vset().vsim(
    "famousPeople",
    model.encode(query_value).astype(np.float32).tobytes()
)

print(f"'entertainer': {entertainer_results}")
# >>> 'entertainer': ['Chaim Topol', 'Freddie Mercury',
# 'Marie Fredriksson', 'Masako Natsume', 'Linus Pauling',
# 'Paul Erdos', 'Maryam Mirzakhani', 'Marie Curie']
```

시맨틱 검색: 정확한 키워드가 일치하지 않더라도 텍스트 임베딩을 활용하여 의미상 유사한 항목 찾기

마찬가지로 "science"를 쿼리로 사용하면 다음과 같은 결과를 얻습니다.

```
'science': ['Marie Curie', 'Linus Pauling', 'Maryam Mirzakhani',
'Paul Erdos', 'Marie Fredriksson', 'Freddie Mercury', 'Masako Natsume',
'Chaim Topol']
```

과학자들의 순위가 가장 높지만 그 뒤에 수학자들이 이어집니다.
수학과 과학의 연관성을 고려하면 이는 합리적으로
보입니다.

`vsim()`에
[필터 표현식](../../data-types/vector-sets/filtered-search.md)을
사용하여 검색을 더 제한할 수도 있습니다. 예를 들어 "science" 쿼리를
반복하되, 이번에는 결과를 2000년 이전에 사망한 사람으로
제한합니다.

```python
query_value = "science"

science2000_results = r.vset().vsim(
    "famousPeople",
    model.encode(query_value).astype(np.float32).tobytes(),
    filter=".died < 2000"
)

print(f"'science2000': {science2000_results}")
# >>> 'science2000': ['Marie Curie', 'Linus Pauling',
# 'Paul Erdos', 'Freddie Mercury', 'Masako Natsume']
```

필터링된 벡터 검색: 벡터 유사도와 속성 필터를 결합하여 메타데이터 조건에 따라 결과 좁히기

불리언 필터 표현식은 벡터 거리 계산이 수행되기 전에 목록의 항목에
적용된다는 점에 유의하세요. 필터 테스트를 통과하지 못한 항목은 순위만
낮아지는 것이 아니라 결과에서 완전히 제거됩니다. 이미 검색에서 걸러진
요소에 대해서는 벡터 거리를 계산할 필요가 없으므로 검색 성능을
개선하는 데 도움이 될 수 있습니다.

## 추가 정보

자세한 정보와 코드 예제는
[벡터 집합](../../data-types/vector-sets/index.md) 문서를 참고하세요.
텍스트 임베딩과 Redis에서 사용할 수 있는 다른 AI 기법에 대한 자세한 내용은
[AI를 위한 Redis](../../ai/index.md) 절을 참고하세요.

[벡터 검색](vecsearch.md)에도 관심이 있을 수 있습니다.
이는 필드에 저장된 벡터 데이터를 기반으로
[JSON](../../data-types/json/index.md) 및
[해시](../../data-types/hashes.md) 문서를 가져올 수 있게 하는
[Redis Search](../../ai/search-and-query/index.md)의
기능입니다.

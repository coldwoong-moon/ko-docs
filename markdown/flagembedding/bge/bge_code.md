<!-- 원문: https://bge-model.com/bge/bge_code.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE-Code-v1

[BGE-Code-v1](https://huggingface.co/BAAI/bge-code-v1)은 코드 검색, 텍스트 검색, 다국어 검색을 지원하는 LLM 기반 코드 임베딩 모델입니다. 주요 능력은 다음과 같습니다.

- 우수한 코드 검색 성능: 영어와 중국어 자연어 쿼리와 20개 프로그래밍 언어를 지원하며 뛰어난 코드 검색 능력을 보입니다.
- 견고한 텍스트 검색 능력: 비슷한 규모의 텍스트 임베딩 모델에 견줄 만한 강력한 텍스트 검색 능력을 유지합니다.
- 폭넓은 다국어 지원: BGE-Code-v1은 포괄적인 다국어 검색 능력을 제공하며 영어, 중국어, 일본어, 프랑스어 등의 언어에서 뛰어난 성능을 보입니다.

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-code-v1](https://huggingface.co/BAAI/bge-code-v1) | 다국어 | 1.5B | 6.18 GB | SOTA 코드 검색 모델로, 다국어 텍스트 검색 성능도 뛰어남 |

```python
from FlagEmbedding import FlagLLMModel

queries = [
    "Delete the record with ID 4 from the 'Staff' table.", 
    'Delete all records in the "Livestock" table where age is greater than 5'
]
documents = [
    "DELETE FROM Staff WHERE StaffID = 4;",
    "DELETE FROM Livestock WHERE age > 5;"
]

model = FlagLLMModel('BAAI/bge-code-v1', 
                    query_instruction_format="<instruct>{}\n<query>{}",
                    query_instruction_for_retrieval="Given a question in text, retrieve SQL queries that are appropriate responses to the question.",
                    trust_remote_code=True,
                    use_fp16=True) # Setting use_fp16 to True speeds up computation with a slight performance degradation
embeddings_1 = model.encode_queries(queries)
embeddings_2 = model.encode_corpus(documents)
similarity = embeddings_1 @ embeddings_2.T
print(similarity)
```

<!-- 원문: https://bge-model.com/bge/bge_icl.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# BGE-EN-ICL

BGE-EN-ICL은 BGE 시리즈의 새로운 SoTA 임베딩 모델로, 다음과 같은 능력을 갖추고 있습니다.

- 인컨텍스트 학습 능력: 쿼리에 퓨샷 예시를 제공하면 모델이 새로운 작업을 처리하는 능력이 크게 향상됩니다.
- 뛰어난 성능: MTEB와 AIR-Bench에서 최고 수준(SOTA)의 성능을 달성했습니다.

| 모델 | 언어 | 매개변수 | 모델 크기 | 설명 |
|---|---|---|---|---|
| [BAAI/bge-en-icl](https://huggingface.co/BAAI/bge-en-icl) | 영어 | 7.1B | 28.5 GB | 인컨텍스트 학습 능력을 갖추고 있으며, 퓨샷 예시를 바탕으로 모델의 잠재력을 최대한 활용합니다 |

## 사용법

```python
from FlagEmbedding import FlagICLModel

documents = [
    "As a general guideline, the CDC's average requirement of protein for women ages 19 to 70 is 46 grams per day. But, as you can see from this chart, you'll need to increase that if you're expecting or training for a marathon. Check out the chart below to see how much protein you should be eating each day.",
    "Definition of summit for English Language Learners. : 1  the highest point of a mountain : the top of a mountain. : 2  the highest level. : 3  a meeting or series of meetings between the leaders of two or more governments."
]

examples = [
    {
        'instruct': 'Given a web search query, retrieve relevant passages that answer the query.',
        'query': 'what is a virtual interface',
        'response': "A virtual interface is a software-defined abstraction that mimics the behavior and characteristics of a physical network interface. It allows multiple logical network connections to share the same physical network interface, enabling efficient utilization of network resources. Virtual interfaces are commonly used in virtualization technologies such as virtual machines and containers to provide network connectivity without requiring dedicated hardware. They facilitate flexible network configurations and help in isolating network traffic for security and management purposes."
    },
    {
        'instruct': 'Given a web search query, retrieve relevant passages that answer the query.',
        'query': 'causes of back pain in female for a week',
        'response': "Back pain in females lasting a week can stem from various factors. Common causes include muscle strain due to lifting heavy objects or improper posture, spinal issues like herniated discs or osteoporosis, menstrual cramps causing referred pain, urinary tract infections, or pelvic inflammatory disease. Pregnancy-related changes can also contribute. Stress and lack of physical activity may exacerbate symptoms. Proper diagnosis by a healthcare professional is crucial for effective treatment and management."
    }
]

queries = ["how much protein should a female eat", "summit define"]

model = FlagICLModel('BAAI/bge-en-icl', 
                     examples_for_task=examples,  # set `examples_for_task=None` to use model without examples
                     examples_instruction_format="<instruct>{}\n<query>{}\n<response>{}") # specify the format to use examples_for_task

embeddings_1 = model.encode_queries(queries)
embeddings_2 = model.encode_corpus(documents)
similarity = embeddings_1 @ embeddings_2.T

print(similarity)
```

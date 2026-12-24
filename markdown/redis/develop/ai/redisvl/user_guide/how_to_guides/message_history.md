<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/user_guide/how_to_guides/message_history/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# LLM 메시지 기록 관리하기

대규모 언어 모델은 본질적으로 상태를 유지하지 않으며 이전 상호 작용에 대해 알지 못합니다. 이는 컨텍스트에 의존하는 긴 대화를 나눌 때 문제가 됩니다. 해결책은 LLM을 호출할 때마다 대화 기록을 저장하고 가져오는 것입니다.

이 안내서에서는 Redis를 사용하여 대화 메시지 기록을 구조화하고, 저장하고, 가져오는 방법을 보여 줍니다.

## 필수 조건

시작하기 전에 다음을 갖추었는지 확인하세요.

- RedisVL 설치: `pip install redisvl`
- 실행 중인 Redis 인스턴스([Redis 8+](https://redis.io/downloads/) 또는 [Redis Cloud](https://redis.io/cloud))

## 배울 내용

이 안내서를 마치면 다음을 할 수 있습니다.

- `MessageHistory`로 대화 메시지 저장하고 가져오기
- 세션 태그로 여러 사용자와 대화 관리하기
- 관련성 기반 컨텍스트 검색에 `SemanticMessageHistory` 사용하기
- 대화 기록에서 잘못되었거나 원하지 않는 메시지 제거하기

```python
from redisvl.extensions.message_history import MessageHistory

chat_history = MessageHistory(name='student tutor')
```

일반적인 LLM API에 맞추기 위해 Redis는 `role`과 `content` 필드로 메시지를 저장합니다.
지원하는 역할은 "system", "user", "llm"입니다.

메시지를 한 번에 하나씩 또는 한꺼번에 저장할 수 있습니다.

```python
chat_history.add_message({"role":"system", "content":"You are a helpful geography tutor, giving simple and short answers to questions about European countries."})
chat_history.add_messages([
    {"role":"user", "content":"What is the capital of France?"},
    {"role":"llm", "content":"The capital is Paris."},
    {"role":"user", "content":"And what is the capital of Spain?"},
    {"role":"llm", "content":"The capital is Madrid."},
    {"role":"user", "content":"What is the population of Great Britain?"},
    {"role":"llm", "content":"As of 2023 the population of Great Britain is approximately 67 million people."},]
    )
```

언제든지 대화의 최근 기록을 가져올 수 있습니다. 기록은 입력 시간 순으로 정렬됩니다.

```python
context = chat_history.get_recent()
for message in context:
    print(message)
```

```
{'role': 'llm', 'content': 'The capital is Paris.'}
{'role': 'user', 'content': 'And what is the capital of Spain?'}
{'role': 'llm', 'content': 'The capital is Madrid.'}
{'role': 'user', 'content': 'What is the population of Great Britain?'}
{'role': 'llm', 'content': 'As of 2023 the population of Great Britain is approximately 67 million people.'}
```

많은 LLM 흐름에서 대화는 일련의 프롬프트와 응답 쌍으로 진행됩니다. MessageHistory는 이를 효율적으로 추가하는 편의 함수 `store()`를 제공합니다.

```python
prompt = "what is the size of England compared to Portugal?"
response = "England is larger in land area than Portal by about 15000 square miles."
chat_history.store(prompt, response)

context = chat_history.get_recent(top_k=6)
for message in context:
    print(message)
```

```
{'role': 'user', 'content': 'And what is the capital of Spain?'}
{'role': 'llm', 'content': 'The capital is Madrid.'}
{'role': 'user', 'content': 'What is the population of Great Britain?'}
{'role': 'llm', 'content': 'As of 2023 the population of Great Britain is approximately 67 million people.'}
{'role': 'user', 'content': 'what is the size of England compared to Portugal?'}
{'role': 'llm', 'content': 'England is larger in land area than Portal by about 15000 square miles.'}
```

## 여러 사용자와 대화 관리하기

여러 대화를 동시에 처리해야 하는 애플리케이션을 위해 Redis는 대화를 분리해서 유지하도록 메시지에 태그를 지정하는 것을 지원합니다.

```python
chat_history.add_message({"role":"system", "content":"You are a helpful algebra tutor, giving simple answers to math problems."}, session_tag='student two')
chat_history.add_messages([
    {"role":"user", "content":"What is the value of x in the equation 2x + 3 = 7?"},
    {"role":"llm", "content":"The value of x is 2."},
    {"role":"user", "content":"What is the value of y in the equation 3y - 5 = 7?"},
    {"role":"llm", "content":"The value of y is 4."}],
    session_tag='student two'
    )

for math_message in chat_history.get_recent(session_tag='student two'):
    print(math_message)
```

```
{'role': 'system', 'content': 'You are a helpful algebra tutor, giving simple answers to math problems.'}
{'role': 'user', 'content': 'What is the value of x in the equation 2x + 3 = 7?'}
{'role': 'llm', 'content': 'The value of x is 2.'}
{'role': 'user', 'content': 'What is the value of y in the equation 3y - 5 = 7?'}
{'role': 'llm', 'content': 'The value of y is 4.'}
```

## 시맨틱 메시지 기록

대화가 길어지면 메시지 목록이 계속 늘어납니다. LLM은 상태를 유지하지 않으므로, LLM이 올바른 컨텍스트를 갖도록 이후 호출마다 이 대화 기록을 계속 전달해야 합니다.

일반적인 흐름은 다음과 같습니다.

```
while True:
    prompt = input('enter your next question')
    context = chat_history.get_recent()
    response = LLM_api_call(prompt=prompt, context=context)
    chat_history.store(prompt, response)
```

이 방식은 동작하지만, 컨텍스트가 계속 늘어나면 LLM 토큰 수도 늘어나 지연 시간과 비용이 증가합니다.

대화 기록을 자를 수 있지만, 그러면 앞부분에 나타난 관련 정보를 잃을 수 있습니다.

더 나은 해결책은 이후 호출마다 관련 있는 대화 컨텍스트만 전달하는 것입니다.

이를 위해 RedisVL에는 벡터 유사도 검색을 사용하여 대화에서 의미상 관련된 부분만 반환하는 `SemanticMessageHistory`가 있습니다.

```python
from redisvl.extensions.message_history import SemanticMessageHistory
from redisvl.utils.vectorize import HFTextVectorizer

semantic_history = SemanticMessageHistory(
    name='tutor',
    vectorizer=HFTextVectorizer(model='sentence-transformers/all-mpnet-base-v2'),
)

semantic_history.add_messages(chat_history.get_recent(top_k=8))
```

```python
prompt = "what have I learned about the size of England?"
semantic_history.set_distance_threshold(0.35)
context = semantic_history.get_relevant(prompt)
for message in context:
    print(message)
```

```
{'role': 'user', 'content': 'what is the size of England compared to Portugal?'}
```

컨텍스트에 포함되는 데 필요한 의미 유사도의 정도를 조정할 수 있습니다.

거리 임곗값을 0.0에 가깝게 설정하면 의미가 정확히 일치해야 하고, 거리 임곗값 2.0은 모든 것을 포함합니다(Redis COSINE 거리 범위는 [0-2]입니다).

```python
semantic_history.set_distance_threshold(0.7)

larger_context = semantic_history.get_relevant(prompt)
for message in larger_context:
    print(message)
```

```
{'role': 'user', 'content': 'what is the size of England compared to Portugal?'}
{'role': 'llm', 'content': 'England is larger in land area than Portal by about 15000 square miles.'}
{'role': 'user', 'content': 'What is the population of Great Britain?'}
{'role': 'llm', 'content': 'As of 2023 the population of Great Britain is approximately 67 million people.'}
{'role': 'user', 'content': 'And what is the capital of Spain?'}
```

## 대화 제어

LLM은 가끔 환각을 일으킬 수 있으며, 이런 경우 잘못된 정보가 컨텍스트로 계속 전달되지 않도록 대화 기록에서 이를 제거하는 것이 유용할 수 있습니다.

```python
semantic_history.store(
    prompt="what is the smallest country in Europe?",
    response="Monaco is the smallest country in Europe at 0.78 square miles." # Incorrect. Vatican City is the smallest country in Europe
)

# get the key of the incorrect message
context = semantic_history.get_recent(top_k=1, raw=True)
bad_key = context[0]['entry_id']
semantic_history.drop(bad_key)

corrected_context = semantic_history.get_recent()
for message in corrected_context:
    print(message)
```

```
{'role': 'user', 'content': 'What is the population of Great Britain?'}
{'role': 'llm', 'content': 'As of 2023 the population of Great Britain is approximately 67 million people.'}
{'role': 'user', 'content': 'what is the size of England compared to Portugal?'}
{'role': 'llm', 'content': 'England is larger in land area than Portal by about 15000 square miles.'}
{'role': 'user', 'content': 'what is the smallest country in Europe?'}
```

## 메시지 수 가져오기

세션에 저장된 메시지의 총수를 가져오려면 `.count()` 메서드를 사용합니다.
선택적으로 `session_tag` 인수를 전달하여 다른 대화 세션의 수를 가져올 수 있습니다.

```python
print(f"Total messages in the session: {chat_history.count()}")
```

```
Total messages in the session: 7
```

## 다음 단계

이제 메시지 기록 관리를 이해했으므로 다음 관련 안내서를 살펴보세요.

- [LLM 응답 캐싱하기](llmcache.md) - 시맨틱 캐싱으로 API 비용 줄이기
- [SemanticRouter로 쿼리 라우팅하기](semantic_router.md) - 사용자 쿼리를 라우트로 분류하기
- [벡터라이저로 임베딩 만들기](vectorizers.md) - 다양한 임베딩 프로바이더 사용하기

## 정리

```python
chat_history.clear()
semantic_history.clear()
```

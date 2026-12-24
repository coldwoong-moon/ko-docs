<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/stopwords/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 불용어

불용어 지원

Redis Open Source에는 기본 [불용어](https://en.wikipedia.org/wiki/Stop_words) 목록이 있습니다. 불용어는 보통 너무 흔해서 검색에 많은 정보를 더하지 않지만 인덱스에서 많은 공간과 CPU 시간을 차지하는 단어입니다.

인덱싱할 때 불용어는 버려지고 인덱싱되지 않습니다. 검색할 때도 무시되며 쿼리 처리기에 전달되지 않은 것처럼 취급됩니다. 이는 쿼리를 파싱할 때 이루어집니다.

현재 기본 불용어 목록은 모든 언어의 모든 전문 인덱스에 적용되며, 인덱스를 만들 때 수동으로 재정의할 수 있습니다.

## 기본 불용어 목록

다음 단어는 기본적으로 불용어로 취급됩니다.

```
 a,    is,    the,   an,   and,  are, as,  at,   be,   but,  by,   for,
 if,   in,    into,  it,   no,   not, of,  on,   or,   such, that, their,
 then, there, these, they, this, to,  was, will, with
```

## 기본 불용어 목록 재정의하기

인덱스의 불용어는 인덱스를 만들 때 [`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/) 명령에 `STOPWORDS` 인수를 사용하여 정의하거나 완전히 비활성화할 수 있습니다.

형식은 `STOPWORDS {number} {stopword} ...`이며, 여기서 number는 제공하는 불용어의 개수입니다. `STOPWORDS` 인수는 `SCHEMA` 인수보다 앞에 와야 합니다. 예를 들면 다음과 같습니다.

```
FT.CREATE myIndex STOPWORDS 3 foo bar baz SCHEMA title TEXT body TEXT 
```

## 불용어 사용 비활성화하기

[`FT.CREATE`](https://redis.io/docs/latest/commands/ft.create/)에 `STOPWORDS 0`을 전달하여 불용어를 완전히 비활성화할 수 있습니다.

## 검색 쿼리에서 불용어 감지 피하기

쿼리가 매우 길고 클라이언트 애플리케이션이 쿼리에 불용어가 없음을 보장하는 드문 사용 사례에서는 쿼리를 파싱할 때 불용어 확인을 피할 수 있습니다. 이렇게 하면 CPU 시간이 조금 절약되며, 쿼리에 수십 개 이상의 용어가 있을 때만 의미가 있습니다. 쿼리에 불용어가 없는지 확인하지 않고 이를 사용하면 빈 쿼리가 될 수 있습니다.

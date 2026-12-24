<!-- 원문: https://neo4j.com/docs/getting-started/cypher/dates-datetimes-durations/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 날짜, 날짜 시간, 기간

## 값 만들고 업데이트하기 {#creating-updating-values}

Datetime 프로퍼티를 가진 노드를 만드는 것부터 시작하겠습니다. 다음 Cypher 쿼리를 실행하면 됩니다.

```cypher
UNWIND [
    { title: "Cypher Basics I",
      created: datetime("2019-06-01T18:40:32.142+0100"),
      datePublished: date("2019-06-01"),
      readingTime: {minutes: 2, seconds: 15} },
    { title: "Cypher Basics II",
      created: datetime("2019-06-02T10:23:32.122+0100"),
      datePublished: date("2019-06-02"),
      readingTime: {minutes: 2, seconds: 30} },
    { title: "Dates, Datetimes, and Durations in Neo4j",
      created: datetime(),
      datePublished: date(),
      readingTime: {minutes: 3, seconds: 30} }
] AS articleProperties

CREATE (article:Article {title: articleProperties.title})
SET article.created = articleProperties.created,
    article.datePublished = articleProperties.datePublished,
    article.readingTime = duration(articleProperties.readingTime)
```

이 쿼리에서는 다음과 같습니다.

- `created` 프로퍼티는 쿼리가 실행된 시점의 날짜 시간과 같은 `DateTime` 타입입니다.
- `date` 프로퍼티는 쿼리가 실행된 시점의 날짜와 같은 `Date` 타입입니다.
- `readingTime`은 3분 30초의 `Duration` 타입입니다.

이 글 노드를 변경하여 `datePublished` 프로퍼티와 `readingTime` 프로퍼티를 업데이트하고 싶을 수 있습니다.

글을 오늘이 아니라 다음 주에 게시하기로 결정하여 이를 변경하려고 합니다. [지원되는 형식](https://neo4j.com/docs/cypher-manual/current/values-and-types/temporal/#cypher-temporal-specify-date)으로 새 `Date` 타입을 만들려면 다음 쿼리를 사용할 수 있습니다.

```cypher
MATCH (article:Article {title: "Dates, Datetimes, and Durations in Neo4j"})
SET article.datePublished = date("2019-09-30")
```

그런데 지원되지 않는 형식을 바탕으로 `Date` 타입을 만들려면 어떻게 해야 할까요? 이때는 [APOC 라이브러리](https://neo4j.com/docs/apoc/current/)의 함수로 문자열을 파싱합니다.

다음 쿼리는 지원되지 않는 데이터 형식을 밀리초 기반 타임스탬프로 파싱하고, 그 타임스탬프로 `Datetime`을 만든 다음, 그 `Datetime`으로 `Date`를 만듭니다.

```cypher
WITH apoc.date.parse("Sun, 29 September 2019", "ms", "EEE, dd MMMM yyyy") AS ms
MATCH (article:Article {title: "Dates, Datetimes, and Durations in Neo4j"})
SET article.datePublished = date(datetime({epochmillis: ms}))
```

같은 방법으로 `created` 프로퍼티를 업데이트할 수 있습니다. 달라지는 점은 `Datetime` 타입을 `Date`로 변환할 필요가 없다는 것뿐입니다.

```cypher
WITH apoc.date.parse("25 September 2019 06:29:39", "ms", "dd MMMM yyyy HH:mm:ss") AS ms
MATCH (article:Article {title: "Dates, Datetimes, and Durations in Neo4j"})
SET article.created = datetime({epochmillis: ms})
```

읽는 데 걸리는 시간이 원래 생각했던 것보다 1분 더 길다고 판단할 수도 있습니다. 다음 쿼리로 `readingTime` 프로퍼티를 업데이트할 수 있습니다.

```cypher
MATCH (article:Article {title: "Dates, Datetimes, and Durations in Neo4j"})
SET article.readingTime =  article.readingTime + duration({minutes: 1})
```

## 값 형식 지정하기 {#formatting-values}

이제 글을 반환하는 쿼리를 작성하려고 합니다. 다음 쿼리를 실행하면 됩니다.

```cypher
MATCH (article:Article)
RETURN article.title AS title,
       article.created AS created,
       article.datePublished AS datePublished,
       article.readingTime AS readingTime
```

**결과**

| title | created | datePublished | readingTime |
| --- | --- | --- | --- |
| "Dates, Datetimes, and Durations in Neo4j" | 2019-09-25T06:29:39Z | 2019-09-29 | P0M0DT270S |

이 값들의 형식을 지정하려면 APOC 라이브러리의 [시간 함수](https://neo4j.com/docs/apoc/current/overview/apoc.temporal/)를 사용할 수 있습니다. 다음 쿼리는 각 시간 타입을 더 읽기 쉬운 형식으로 바꿉니다.

```cypher
MATCH (article:Article)
RETURN article.title AS title,
       apoc.temporal.format(article.created, "dd MMMM yyyy HH:mm") AS created,
       apoc.temporal.format(article.datePublished,"dd MMMM yyyy") AS datePublished,
       apoc.temporal.format(article.readingTime, "mm:ss") AS readingTime
```

**결과**

| title | created | datePublished | readingTime |
| --- | --- | --- | --- |
| "Dates, Datetimes, and Durations in Neo4j" | "25 September 2019 06:29" | "29 September 2019" | "04:30" |

## 값 비교하고 필터링하기 {#comparing-filtering-values}

이러한 시간 값을 기준으로 글을 필터링하려면 어떻게 해야 할까요?

2019년 6월 1일에 게시된 글을 찾는 것부터 시작하겠습니다. 다음 쿼리가 이를 수행합니다.

```cypher
MATCH (article:Article)
WHERE article.datePublished = date({year: 2019, month: 6, day: 1})
RETURN article.title AS title,
       article.created AS created,
       article.datePublished AS datePublished,
       article.readingTime AS readingTime
```

**결과**

| title | created | datePublished | readingTime |
| --- | --- | --- | --- |
| "Cypher Basics I" | 2019-06-01T18:40:32.142+01:00 | 2019-06-01 | P0M0DT135S |

2019년 6월에 게시된 모든 글을 찾으려면 어떻게 해야 할까요? 다음 쿼리를 작성할 수 있습니다.

```cypher
MATCH (article:Article)
WHERE article.datePublished = date({year: 2019, month: 6})
RETURN article.title AS title,
       article.created AS created,
       article.datePublished AS datePublished,
       article.readingTime AS readingTime
```

이 쿼리를 실행하면 다음 결과를 얻습니다.

**결과**

| title | created | datePublished | readingTime |
| --- | --- | --- | --- |
| "Cypher Basics I" | 2019-06-01T18:40:32.142+01:00 | 2019-06-01 | P0M0DT135S |

뭔가 이상합니다. 2019년 6월 2일에 게시된 `Cypher Basics II` 글은 어떻게 된 걸까요? 문제는 `date({year: 2019, month:6})`이 `2019-06-01`을 반환하므로 2019년 6월 1일에 게시된 글만 찾는다는 것입니다.

2019년 6월 1일과 2019년 7월 1일 사이에 게시된 글을 찾도록 쿼리를 수정해야 합니다. 다음 쿼리가 이를 수행합니다.

```cypher
MATCH (article:Article)
WHERE date({year: 2019, month: 7}) > article.datePublished >= date({year: 2019, month: 6})
RETURN article.title AS title,
       article.created AS created,
       article.datePublished AS datePublished,
       article.readingTime AS readingTime
```

**결과**

| title | created | datePublished | readingTime |
| --- | --- | --- | --- |
| "Cypher Basics I" | 2019-06-01T18:40:32.142+01:00 | 2019-06-01 | P0M0DT135S |
| "Cypher Basics II" | 2019-06-02T10:23:32.122+01:00 | 2019-06-02 | P0M0DT150S |

`Datetime` 값을 저장하는 `created` 프로퍼티를 기준으로 필터링하려면 어떻게 해야 할까요? `Datetime` 값을 필터링할 때도 `Date` 값과 같은 방법을 사용해야 합니다. 다음 쿼리는 2019년 7월 이후에 만들어진 글을 찾습니다.

```cypher
MATCH (article:Article)
WHERE article.created > datetime({year: 2019, month: 7})
RETURN article.title AS title,
       article.created AS created,
       article.datePublished AS datePublished,
       article.readingTime AS readingTime
```

**결과**

| title | created | datePublished | readingTime |
| --- | --- | --- | --- |
| "Dates, Datetimes, and Durations in Neo4j" | 2019-09-25T06:04:39.072Z | 2019-09-25 | P0M0DT210S |

마지막으로 기간을 필터링해 보겠습니다. 3분 이내에 읽을 수 있는 글을 찾고 싶을 수 있습니다.

다음 쿼리로 시작합니다.

```cypher
MATCH (article:Article)
WHERE article.readingTime <= duration("PT3M")
RETURN article.title AS title,
       article.created AS created,
       article.datePublished AS datePublished,
       article.readingTime AS readingTime
```

그러나 이 쿼리의 출력은 *no changes, no records*입니다.

기간을 비교하려면 기간을 날짜에 더한 다음 비교해야 합니다. 이 쿼리에서 날짜 자체는 중요하지 않으므로 현재 시각을 사용해 이 문제를 해결합니다. 현재 시각은 [`datetime()` 함수](https://neo4j.com/docs/cypher-manual/current/functions/temporal/#functions-datetime)를 호출하여 얻을 수 있습니다.

수정한 쿼리는 다음과 같습니다.

```cypher
MATCH (article:Article)
WHERE datetime() + article.readingTime <= datetime() + duration("PT3M")
RETURN article.title AS title,
       article.created AS created,
       article.datePublished AS datePublished,
       article.readingTime AS readingTime
```

**결과**

| title | created | datePublished | readingTime |
| --- | --- | --- | --- |
| "Cypher Basics I" | "01 June 2019 18:40" | "01 June 2019" | "02:15" |
| "Cypher Basics II" | "02 June 2019 10:23" | "02 June 2019" | "02:30" |

## 자료 {#cypher-resources}

이 절에서는 APOC 라이브러리를 사용하여 시간 타입을 더 효과적으로 다루는 방법을 보여 주었습니다. 아래는 Neo4j에서 시간 타입을 사용하는 방법을 더 배울 수 있는 자료입니다.

- [Cypher의 시간(날짜/시각) 값](https://neo4j.com/docs/cypher-manual/current/values-and-types/temporal/)
- [APOC 라이브러리](https://neo4j.com/docs/apoc/current/)
  - [날짜와 시각 변환](https://neo4j.com/docs/apoc/current/temporal/datetime-conversions/)
  - [시간 함수](https://neo4j.com/docs/apoc/current/temporal/temporal-conversions/)
- [개발자 블로그: Cypher Sleuthing: Dealing with Dates, Part 1](https://neo4j.com/developer-blog/cypher-sleuthing-dealing-with-dates-part-1/)

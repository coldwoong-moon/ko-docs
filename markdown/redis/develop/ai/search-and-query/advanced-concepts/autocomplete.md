<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/autocomplete/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis를 사용한 자동 완성

접두사 기반 제안을 효율적으로 가져오기 위해 Redis의 자동 완성 기능을 사용하는 방법을 알아봅니다.

## 개요

Redis Search는 [트라이 기반](https://en.wikipedia.org/wiki/Trie) 데이터 구조에 저장된 제안을 사용하는 자동 완성 기능을 제공합니다.
이 기능을 사용하면 사용자가 입력한 접두사를 기반으로 순위가 매겨진 제안을 저장하고 가져올 수 있으므로 검색 상자, 명령 완성, 챗봇 응답 같은 애플리케이션에 유용합니다.

이 안내서에서는 [`FT.SUGADD`](https://redis.io/docs/latest/commands/ft.sugadd/), [`FT.SUGGET`](https://redis.io/docs/latest/commands/ft.sugget/), [`FT.SUGDEL`](https://redis.io/docs/latest/commands/ft.sugdel/), [`FT.SUGLEN`](https://redis.io/docs/latest/commands/ft.suglen/) 명령을 사용하여 자동 완성을 구현하는 방법과, 이 명령을 [`FT.SEARCH`](https://redis.io/docs/latest/commands/ft.search/)와 함께 사용하는 몇 가지 예제를 다룹니다.

## 자동 완성 제안 추가하기

제안 사전에 구문이나 단어를 추가하려면 [`FT.SUGADD`](https://redis.io/docs/latest/commands/ft.sugadd/) 명령을 사용하세요.
각 항목에 점수를 할당하며, 이 점수가 결과에서의 순위를 결정합니다.

```
FT.SUGADD autocomplete "hello world" 100
FT.SUGADD autocomplete "hello there" 90
FT.SUGADD autocomplete "help me" 80
FT.SUGADD autocomplete "hero" 70
```

위 예제에서는 정수 점수를 사용했지만 점수 인수는 부동 소수점으로 설명되어 있습니다.
정수 점수는 내부적으로 부동 소수점으로 변환됩니다.
또한 위 예제의 "`autocomplete`"는 키의 이름일 뿐이며 원하는 어떤 키 이름이든 사용할 수 있습니다.

### 선택적 인수

`FT.SUGADD` 명령은 두 개의 선택적 인수를 받을 수 있습니다.

- `INCR`: 점수를 바꾸는 대신 제안의 기존 항목을 주어진 점수만큼 증가시킵니다. 사용자 쿼리에 따라 사전을 실시간으로 업데이트할 때 유용합니다.
- `PAYLOAD`: 제안과 함께 문자열을 저장하며, `FT.SUGGET`에 `WITHPAYLOADS` 인수를 추가하여 가져올 수 있습니다.

## 제안 가져오기

주어진 접두사에 대한 자동 완성 제안을 얻으려면 [`FT.SUGGET`](https://redis.io/docs/latest/commands/ft.sugget/) 명령을 사용하세요.

```
redis> FT.SUGGET autocomplete "he"
1) "hero"
2) "help me"
3) "hello world"
4) "hello there"
```

점수를 보려면 `WITHSCORES` 옵션을 사용하세요.

```
redis> FT.SUGGET autocomplete "he" WITHSCORES
1) "hero"
2) "40.414520263671875"
3) "help me"
4) "32.65986251831055"
5) "hello world"
6) "31.62277603149414"
7) "hello there"
8) "28.460498809814453"
```

### 퍼지 일치 활성화하기

작은 철자 실수나 오타를 허용하려면 `FUZZY` 옵션을 사용하세요. 이 옵션은 제공된 접두사와의 [레벤슈타인 거리](https://en.wikipedia.org/wiki/Levenshtein_distance)가 1인 접두사를 포함하는 퍼지 접두사 검색을 수행합니다.

```
redis> FT.SUGGET autocomplete hell FUZZY
1) "hello world"
2) "hello there"
3) "help me"
```

### 선택적 인수

`FT.SUGGET`에는 세 가지 추가 인수를 사용할 수 있습니다.

- `MAX num`: 결과를 최대 `num`개로 제한합니다. `MAX`의 기본값은 5입니다.
- `WITHSCORES`: 각 제안의 점수를 반환합니다.
- `WITHPAYLOADS`: 제안과 함께 저장된 선택적 페이로드를 반환합니다. 항목에 페이로드가 없으면 `nil` 응답이 반환됩니다.

    ```
    redis> FT.SUGADD autocomplete hero 70 PAYLOAD "you're no hero"
    (integer) 4
    redis> FT.SUGGET autocomplete "hr" FUZZY WITHPAYLOADS
    1) "hero"
    2) "you're no hero"
    3) "help me"
    4) (nil)
    5) "hello world"
    6) (nil)
    7) "hello there"
    8) (nil)
    ```

## 제안 삭제하기

사전에서 특정 제안을 제거하려면 `FT.SUGDEL` 명령을 사용하세요.

```
redis> FT.SUGDEL autocomplete "help me"
(integer) 1
```

삭제한 후에는 `FT.SUGGET autocomplete hell FUZZY`를 실행해도 더 이상 "help me"가 반환되지 않습니다.

## 제안 개수 확인하기

주어진 제안 사전의 항목 수를 얻으려면 `FT.SUGLEN` 명령을 사용하세요.

```
redis> FT.SUGLEN autocomplete
(integer) 3
```

## 검색과 함께 자동 완성 사용하기

일반적인 접근 방식은 다음과 같습니다.

1. 사용자가 텍스트 필드에 입력하는 동안 FT.SUGGET으로 쿼리 완성을 제안합니다.
1. 사용자가 제안을 선택하면 선택한 용어로 FT.SEARCH를 실행하여 전체 검색 결과를 얻습니다.

워크플로 예제

1. 주어진 사용자 입력에 대한 제안을 가져옵니다.

    ```
    FT.SUGGET autocomplete "hel"
    ```

1. 사용자의 선택을 받습니다.
1. 선택한 제안을 전문 검색에 사용합니다.

    ```
    FT.SEARCH index "hello world"
    ```

### 자동 완성과 전문 검색 중 선택하기

- 빠른 실시간 접두사 기반 제안 조회가 필요하면 `FT.SUGGET`을 사용하세요.
- 문서 조회, 필터링, 관련성 기반 순위가 필요하면 `FT.SEARCH`를 사용하세요.

## 자동 완성 사용 사례

Redis Search의 자동 완성 기능은 다음과 같은 용도에 유용합니다.

- **검색 상자 제안**: 사용자가 입력하는 동안 실시간 제안을 제공합니다.
- **명령 완성**: CLI 도구에 자동 완성을 제공합니다.
- **제품 검색**: 전자 상거래 애플리케이션에서 제품 이름을 제안합니다.
- **챗봇 응답**: 자주 쓰는 구문을 동적으로 추천합니다.

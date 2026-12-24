<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/top-k/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Top-K

Top-K는 데이터 스트림에서 가장 자주 나타나는 항목을 찾을 수 있게 해 주는 확률적 데이터 구조입니다.

??? note "Top-K 명령 요약(명령 7개)"

    [레퍼런스 보기](https://redis.io/docs/latest/commands/?group=topk)

    - [`TOPK.ADD`](https://redis.io/docs/latest/commands/topk.add/) (v2.0.0): Top-k 스케치에 항목을 추가합니다. 여러 항목을 동시에 추가할 수 있습니다.
    - [`TOPK.COUNT`](https://redis.io/docs/latest/commands/topk.count/) (v2.0.0): 스케치에 있는 항목 하나 이상의 개수를 반환합니다
    - [`TOPK.INCRBY`](https://redis.io/docs/latest/commands/topk.incrby/) (v2.0.0): 항목 하나 이상의 개수를 increment만큼 증가시킵니다
    - [`TOPK.INFO`](https://redis.io/docs/latest/commands/topk.info/) (v2.0.0): 스케치의 정보를 반환합니다
    - [`TOPK.LIST`](https://redis.io/docs/latest/commands/topk.list/) (v2.0.0): Top-K 스케치에 있는 항목의 전체 목록을 반환합니다.
    - [`TOPK.QUERY`](https://redis.io/docs/latest/commands/topk.query/) (v2.0.0): 스케치에 항목이 하나 이상 있는지 확인합니다
    - [`TOPK.RESERVE`](https://redis.io/docs/latest/commands/topk.reserve/) (v2.0.0): 지정한 매개변수로 Top-K 스케치를 초기화합니다

Top K는 스트림에서 순위가 가장 높은 `K`개 요소를 추정하는 데 사용하는 Redis Open Source의 확률적 데이터 구조입니다.

여기서 "순위가 가장 높은"은 "가장 큰 수나 점수가 붙은 요소"를 뜻하며, 점수는 요소가 스트림에 나타난 횟수일 수 있습니다. 따라서 이 데이터 구조는 스트림에서 빈도가 가장 높은 요소를 찾는 데 안성맞춤입니다.
매우 흔한 응용 하나는 네트워크 이상과 DDoS 공격을 감지하는 것으로, Top K는 다음 질문에 답할 수 있습니다. 같은 주소로 향하거나 같은 IP에서 오는 요청의 흐름이 갑자기 증가했는가?

실제로 카운트-민 스케치의 기능과 일부 겹치지만 두 데이터 구조는 서로 다르며 다른 사용 사례에 적용해야 합니다.

Redis Open Source의 Top-K 구현은 Junzhi Gong 등이 발표한 [HeavyKeepers](https://www.usenix.org/conference/atc18/presentation/gong) 알고리즘을 바탕으로 합니다. 이 알고리즘은 "count-all"과 "admit-all-count-some" 같은 예전 방식 대신 "**지수 감쇠 카운트(count-with-exponential-decay)**" 전략을 채택합니다. 이 전략은 쥐(작은) 흐름에 불리하게 편향되어 있고 코끼리(큰) 흐름에는 제한적인 영향만 줍니다. 이 구현은 두 데이터 구조를 함께 사용합니다. 하나는 (카운트-민 스케치와 비슷하게) 확률적 개수를 담는 해시 테이블이고, 다른 하나는 개수가 가장 큰 `K`개 항목을 담는 최소 힙입니다. 이를 통해 이전의 확률적 알고리즘보다 짧은 실행 시간으로 높은 정확도를 보장하면서, 메모리 사용량은 정렬 집합이 일반적으로 요구하는 양의 일부로 유지합니다. 요소가 Top K 목록에 추가되거나 제거될 때 실시간 알림을 받을 수 있다는 이점도 있습니다.

## 사용 사례

**인기 해시태그(소셜 미디어 플랫폼, 뉴스 배포 네트워크)**

이 애플리케이션은 다음 질문에 답합니다.

- 지난 X시간 동안 사람들이 가장 많이 언급한 해시태그 K개는 무엇인가?
- 오늘 읽기/조회 수가 가장 많은 뉴스 K개는 무엇인가?

데이터 흐름은 들어오는 소셜 미디어 게시물이며, 여기서 여러 해시태그를 파싱해 냅니다.

[`TOPK.LIST`](https://redis.io/docs/latest/commands/topk.list) 명령의 시간 복잡도는 `O(K*log(k))`이므로 `K`가 작으면 모든 해시태그의 집합이나 정렬 집합을 따로 유지할 필요가 없습니다. Top K 자체에서 직접 쿼리할 수 있습니다.

## 예제

이 예제는 온라인 쇼핑에서 "bike"와 함께 사용된 키워드(예: "bike store", "bike handlebars")를 추적하는 방법을 보여 줍니다. 다음과 같이 진행합니다.

- [`TOPK.RESERVE`](https://redis.io/docs/latest/commands/topk.reserve/)를 사용하여 특정 매개변수로 top K 스케치를 초기화합니다. 참고: `width`, `depth`, `decay_constant` 매개변수는 생략할 수 있으며, 없으면 각각 기본값 7, 8, 0.9로 설정됩니다.

    ```
    > TOPK.RESERVE key k width depth decay_constant
    ```

- [`TOPK.ADD`](https://redis.io/docs/latest/commands/topk.add)를 사용하여 스케치에 항목을 추가합니다. 보시다시피 여러 항목을 동시에 추가할 수 있습니다. 추가 항목을 넣을 때 항목이 반환되면 그 항목이 상위 항목의 최소 힙에서 밀려났다는 뜻입니다. 아래 예제에서는 반환된 항목이 더 이상 상위 5개에 들지 않는다는 뜻이고, 그렇지 않으면 `nil`이 반환됩니다. 이를 통해 top K 목록에 들어오거나 밀려나는 헤비 히터 항목을 동적으로 감지할 수 있습니다.

    아래 예제에서는 "pedals"가 "handlebars"를 밀어내며, "pedals"가 추가된 후 "handlebars"가 반환됩니다. 또한 "store"와 "seat"를 두 번째로 추가할 때는 이미 top K에 있으므로 아무것도 반환되지 않는다는 점에 주목하세요.

- [`TOPK.LIST`](https://redis.io/docs/latest/commands/topk.list)를 사용하여 지금까지 입력한 항목을 나열합니다.

- [`TOPK.QUERY`](https://redis.io/docs/latest/commands/topk.query/)를 사용하여 항목이 top K 목록에 있는지 확인합니다. [`TOPK.ADD`](https://redis.io/docs/latest/commands/topk.add)와 마찬가지로 여러 항목을 동시에 쿼리할 수 있습니다.

```text
> TOPK.RESERVE bikes:keywords 5 2000 7 0.925
OK
> TOPK.ADD bikes:keywords store seat handlebars handles pedals tires store seat
1) (nil)
2) (nil)
3) (nil)
4) (nil)
5) (nil)
6) "handlebars"
7) (nil)
8) (nil)
> TOPK.LIST bikes:keywords
1) "store"
2) "seat"
3) "pedals"
4) "tires"
5) "handles"
> TOPK.QUERY bikes:keywords store handlebars
1) (integer) 1
2) (integer) 0
```

Top-K 연산: 데이터 스트림에서 가장 자주 나타나는 항목을 찾아야 할 때 TOPK.RESERVE로 스케치를 초기화하고, TOPK.ADD로 항목 빈도를 추적하고, TOPK.LIST로 상위 항목을 가져오고, TOPK.QUERY로 소속 여부 확인하기

## 크기 정하기

Top K 스케치의 크기를 선택하는 것은 비교적 쉽습니다. 설정해야 하는 두 매개변수가 목록에 유지하려는 요소 수(K)의 직접적인 함수이기 때문입니다.

원하는 `k`를 알면 너비와 깊이를 쉽게 구할 수 있습니다.

```
width = k*log(k)
depth =  log(k)  # but a minimum of 5
```

`decay_constant`에는 많은 경우에 최적인 것으로 밝혀진 `0.9`를 사용할 수 있지만, 여러 값을 실험하여 사용 사례에 가장 잘 맞는 값을 찾을 수 있습니다.

## 성능

top-k의 삽입 시간 복잡도는 O(K + depth) ≈ O(K)이고 조회 시간 복잡도는 O(K)입니다. 여기서 K는 목록에 유지할 상위 요소의 수이고 depth는 사용하는 해시 함수의 수입니다.

## 학술 자료

- [HeavyKeeper: An Accurate Algorithm for Finding Top-k Elephant Flows.](https://yangtonghome.github.io/uploads/HeavyKeeper_ToN.pdf)

## 참고 자료

- [Meet Top-K: an Awesome Probabilistic Addition to Redis](https://redis.com/blog/meet-top-k-awesome-probabilistic-addition-redis/)

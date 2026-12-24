<!-- 원문: https://redis.io/docs/latest/develop/data-types/vector-sets/scalability/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 확장성

더 큰 데이터셋과 워크로드를 처리하도록 Redis 벡터 집합 확장하기

## 다중 인스턴스 확장성

벡터 집합은 데이터를 여러 Redis 인스턴스로 샤딩하여 수평으로 확장할 수 있습니다. 데이터셋을 여러 키와 노드에 걸쳐 수동으로 분할하는 방식입니다.

### 전략 예시

일관된 해시를 사용하여 데이터를 샤딩할 수 있습니다.

```python
key_index = crc32(item) % 3
key = f"vset:{key_index}"
```

그런 다음 요소를 서로 다른 키에 추가합니다.

```bash
VADD vset:0 VALUES 3 0.1 0.2 0.3 item1
VADD vset:1 VALUES 3 0.4 0.5 0.6 item2
```

모든 샤드에 걸쳐 유사도 검색을 실행하려면 각 키에 [`VSIM`](https://redis.io/docs/latest/commands/vsim/) 명령을 보낸 다음 클라이언트 측에서 결과를 병합합니다.

```bash
VSIM vset:0 VALUES ... WITHSCORES
VSIM vset:1 VALUES ... WITHSCORES
VSIM vset:2 VALUES ... WITHSCORES
```

그런 다음 결과를 합쳐 점수순으로 정렬합니다.

## 주요 속성

- 쓰기 연산([`VADD`](https://redis.io/docs/latest/commands/vadd/), [`VREM`](https://redis.io/docs/latest/commands/vrem/))은 선형으로 확장됩니다. 여러 인스턴스에 병렬로 삽입할 수 있습니다.
- 읽기 연산([`VSIM`](https://redis.io/docs/latest/commands/vsim/))은 선형으로 확장되지 않습니다. 전체 결과 집합을 얻으려면 모든 샤드를 쿼리해야 합니다.
- 벡터 집합이 작을수록 쿼리가 빠르므로 분산하면 노드당 쿼리 시간을 줄이는 데 도움이 됩니다.
- 클라이언트 측에서 결과를 병합하면 로직이 단순하게 유지되고 서버 측 오버헤드가 추가되지 않습니다.

## 가용성 이점

이 샤딩 모델은 내결함성도 개선합니다.

- 인스턴스 하나가 중단되어도 다른 인스턴스에서 부분 결과를 가져올 수 있습니다.
- 타임아웃과 부분 대체 처리를 사용하여 회복력을 높입니다.

## 지연 시간 고려 사항

N개의 인스턴스에 걸쳐 지연 시간이 누적되지 않게 하는 방법은 다음과 같습니다.

- 모든 샤드에 쿼리를 병렬로 보냅니다.
- 가장 느린 응답을 기다립니다.

이렇게 하면 전체 지연 시간이 모든 시간의 합이 아니라 가장 느린 샤드의 시간에 가까워집니다.

## 요약

| 목표                      | 방법                                          |
|---------------------------|---------------------------------------------------|
| 삽입 확장             | 데이터를 여러 키와 인스턴스로 분할              |
| 읽기 확장               | 모든 샤드를 쿼리하고 결과 병합                |
| 고가용성         | 일부 샤드가 실패하면 부분 결과 수용      |
| 성능 유지      | 노드당 순회가 빨라지도록 더 작은 샤드 사용  |

## 함께 보기

- [성능](performance.md)
- [필터링된 검색](filtered-search.md)
- [메모리 사용량](memory.md)

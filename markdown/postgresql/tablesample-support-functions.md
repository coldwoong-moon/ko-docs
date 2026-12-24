<!-- 원문: https://www.postgresql.org/docs/19/tablesample-support-functions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 59.1. 샘플링 방법 지원 함수 {#TABLESAMPLE-SUPPORT-FUNCTIONS}

TSM 핸들러 함수는 아래에 설명하는 지원 함수에 대한 포인터가 담긴, palloc으로 할당한 `TsmRoutine` 구조체를 반환합니다. 대부분의 함수는 필수이지만 일부는 선택 사항이며, 선택 사항인 함수의 포인터는 NULL일 수 있습니다.

```text
void
SampleScanGetSampleSize (PlannerInfo *root,
                         RelOptInfo *baserel,
                         List *paramexprs,
                         BlockNumber *pages,
                         double *tuples);
```

이 함수는 계획 단계에서 호출됩니다. 샘플 스캔 중에 읽을 릴레이션 페이지의 수와 스캔이 선택할 튜플의 수를 추정해야 합니다. (예를 들어 샘플링 비율을 추정한 다음 `baserel->pages`와 `baserel->tuples` 숫자에 그 비율을 곱하고 결과를 정수 값으로 반올림하여 구할 수 있습니다.) `paramexprs` 목록에는 `TABLESAMPLE` 절의 매개변수인 표현식이 들어 있습니다. 추정을 위해 그 값이 필요하면 `estimate_expression_value()`를 사용하여 이 표현식들을 상수로 줄이려고 시도하는 것이 좋습니다. 하지만 함수는 표현식을 줄일 수 없더라도 크기 추정값을 제공해야 하며, 값이 유효하지 않아 보이더라도 실패해서는 안 됩니다(그 값은 런타임 값이 무엇일지에 대한 추정일 뿐이라는 점을 기억하세요). `pages`와 `tuples` 매개변수는 출력입니다.

```text
void
InitSampleScan (SampleScanState *node,
                int eflags);
```

SampleScan 플랜 노드의 실행을 위해 초기화합니다. 이 함수는 실행기 시작 중에 호출됩니다. 처리를 시작하기 전에 필요한 초기화를 모두 수행해야 합니다. `SampleScanState` 노드는 이미 만들어져 있지만 그 `tsm_state` 필드는 NULL입니다. `InitSampleScan` 함수는 샘플링 방법에 필요한 내부 상태 데이터를 palloc으로 할당하고 그에 대한 포인터를 `node->tsm_state`에 저장할 수 있습니다. 스캔할 테이블에 대한 정보는 `SampleScanState` 노드의 다른 필드를 통해 접근할 수 있습니다(하지만 `node->ss.ss_currentScanDesc` 스캔 디스크립터는 아직 설정되어 있지 않다는 점에 유의하세요). `eflags`에는 이 플랜 노드에 대한 실행기의 작동 모드를 설명하는 플래그 비트가 들어 있습니다.

`(eflags & EXEC_FLAG_EXPLAIN_ONLY)`가 참이면 스캔이 실제로 수행되지 않으므로, 이 함수는 `EXPLAIN`과 `EndSampleScan`에 대해 노드 상태를 유효하게 만드는 데 필요한 최소한의 작업만 해야 합니다.

이 함수는 생략할 수 있으며(포인터를 NULL로 설정합니다), 그 경우 `BeginSampleScan`이 샘플링 방법에 필요한 모든 초기화를 수행해야 합니다.

```text
void
BeginSampleScan (SampleScanState *node,
                 Datum *params,
                 int nparams,
                 uint32 seed);
```

샘플링 스캔의 실행을 시작합니다. 이 함수는 튜플을 가져오려는 첫 번째 시도 직전에 호출되며, 스캔을 다시 시작해야 하면 다시 호출될 수 있습니다. 스캔할 테이블에 대한 정보는 `SampleScanState` 노드의 필드를 통해 접근할 수 있습니다(하지만 `node->ss.ss_currentScanDesc` 스캔 디스크립터는 아직 설정되어 있지 않다는 점에 유의하세요). 길이가 `nparams`인 `params` 배열에는 `TABLESAMPLE` 절에 제공된 매개변수의 값이 들어 있습니다. 이 값들은 샘플링 방법의 `parameterTypes` 목록에 지정된 개수와 타입을 가지며, 널이 아님이 확인되어 있습니다. `seed`에는 샘플링 방법 안에서 생성하는 난수에 사용할 시드가 들어 있습니다. `REPEATABLE` 값이 주어졌으면 그 값에서 파생된 해시이고, 그렇지 않으면 `random()`의 결과입니다.

이 함수는 `node->use_bulkread`와 `node->use_pagemode` 필드를 조정할 수 있습니다. `node->use_bulkread`가 `true`이면(기본값입니다), 스캔은 사용 후 버퍼를 재활용하도록 장려하는 버퍼 접근 전략을 사용합니다. 스캔이 테이블 페이지의 작은 일부만 방문할 것이라면 이 값을 `false`로 설정하는 것이 합리적일 수 있습니다. `node->use_pagemode`가 `true`이면(기본값입니다), 스캔은 방문한 각 페이지의 모든 튜플에 대해 한 번에 가시성 검사를 수행합니다. 스캔이 방문한 각 페이지에서 튜플의 작은 일부만 선택할 것이라면 이 값을 `false`로 설정하는 것이 합리적일 수 있습니다. 그러면 수행되는 튜플 가시성 검사의 수가 줄어들지만, 더 많은 잠금이 필요하므로 각 검사의 비용은 더 커집니다.

샘플링 방법이 `repeatable_across_scans`로 표시되어 있으면, 재스캔 중에 원래와 같은 튜플 집합을 선택할 수 있어야 합니다. 즉, (`TABLESAMPLE` 매개변수와 시드가 변경되지 않은 경우) `BeginSampleScan`을 새로 호출하면 이전과 같은 튜플이 선택되어야 합니다.

```text
BlockNumber
NextSampleBlock (SampleScanState *node, BlockNumber nblocks);
```

스캔할 다음 페이지의 블록 번호를 반환하거나, 스캔할 페이지가 남아 있지 않으면 `InvalidBlockNumber`를 반환합니다.

이 함수는 생략할 수 있으며(포인터를 NULL로 설정합니다), 그 경우 코어 코드가 전체 릴레이션에 대해 순차 스캔을 수행합니다. 이러한 스캔은 동기화된 스캔을 사용할 수 있으므로, 샘플링 방법은 매 스캔에서 릴레이션 페이지를 같은 순서로 방문한다고 가정할 수 없습니다.

```text
OffsetNumber
NextSampleTuple (SampleScanState *node,
                 BlockNumber blockno,
                 OffsetNumber maxoffset);
```

지정된 페이지에서 샘플링할 다음 튜플의 오프셋 번호를 반환하거나, 샘플링할 튜플이 남아 있지 않으면 `InvalidOffsetNumber`를 반환합니다. `maxoffset`은 페이지에서 사용 중인 가장 큰 오프셋 번호입니다.

!!! note "Note"

    `1 .. maxoffset` 범위의 오프셋 번호 중 어느 것에 실제로 유효한 튜플이 들어 있는지는 `NextSampleTuple`에 명시적으로 알려 주지 않습니다. 코어 코드가 누락되거나 보이지 않는 튜플을 샘플링하라는 요청을 무시하므로 이는 보통 문제가 되지 않으며, 샘플에 편향을 초래하지도 않습니다. 하지만 필요하면 함수는 `node->donetuples`를 사용하여 자신이 반환한 튜플 중 몇 개가 유효하고 보이는 것이었는지 살펴볼 수 있습니다.

!!! note "Note"

    `NextSampleTuple`은 `blockno`가 가장 최근의 `NextSampleBlock` 호출이 반환한 것과 같은 페이지 번호라고 가정해서는 *안 됩니다*. 이 번호는 이전의 어떤 `NextSampleBlock` 호출이 반환한 것이지만, 코어 코드는 프리페치를 지원하기 위해 실제로 페이지를 스캔하기에 앞서 `NextSampleBlock`을 호출할 수 있습니다. 주어진 페이지의 샘플링이 시작되면 `InvalidOffsetNumber`가 반환될 때까지 연속된 `NextSampleTuple` 호출이 모두 같은 페이지를 참조한다고 가정해도 됩니다.

```text
void
EndSampleScan (SampleScanState *node);
```

스캔을 끝내고 리소스를 해제합니다. palloc으로 할당한 메모리를 해제하는 것은 보통 중요하지 않지만, 외부에서 볼 수 있는 리소스는 정리해야 합니다. 그러한 리소스가 없는 일반적인 경우에는 이 함수를 생략할 수 있습니다(포인터를 NULL로 설정합니다).

<!-- 원문: https://www.postgresql.org/docs/19/custom-scan-execution.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 60.3. 사용자 정의 스캔 실행하기 {#CUSTOM-SCAN-EXECUTION}

`CustomScan`이 실행될 때 그 실행 상태는 `CustomScanState`로 표현되며, 이는 다음과 같이 선언됩니다.

```text
typedef struct CustomScanState
{
    ScanState ss;
    uint32    flags;
    const CustomExecMethods *methods;
} CustomScanState;
```

`ss`는 다른 스캔 상태와 마찬가지로 초기화되지만, 스캔이 기본 릴레이션이 아니라 조인에 대한 것이면 `ss.ss_currentRelation`은 NULL로 남겨 둡니다. `flags`는 `CustomPath`와 `CustomScan`에서와 같은 의미를 가진 비트 마스크입니다. `methods`는 필요한 사용자 정의 스캔 상태 메서드를 구현하는 (보통 정적으로 할당된) 객체를 가리켜야 하며, 이 메서드들은 아래에서 더 자세히 설명합니다. 일반적으로 `CustomScanState`는 `copyObject`를 지원할 필요가 없으며, 실제로는 위의 구조체를 첫 번째 멤버로 내장하는 더 큰 구조체가 됩니다.

## 60.3.1. 사용자 정의 스캔 실행 콜백 {#CUSTOM-SCAN-EXECUTION-CALLBACKS}

```text
void (*BeginCustomScan) (CustomScanState *node,
                         EState *estate,
                         int eflags);
```

제공된 `CustomScanState`의 초기화를 완료합니다. 표준 필드는 `ExecInitCustomScan`이 초기화했지만, 비공개 필드는 여기서 초기화해야 합니다.

```text
TupleTableSlot *(*ExecCustomScan) (CustomScanState *node);
```

다음 스캔 튜플을 가져옵니다. 남은 튜플이 있으면 현재 스캔 방향의 다음 튜플로 `ps_ResultTupleSlot`을 채운 다음 그 튜플 슬롯을 반환해야 합니다. 남은 튜플이 없으면 `NULL`이나 빈 슬롯을 반환해야 합니다.

```text
void (*EndCustomScan) (CustomScanState *node);
```

`CustomScanState`와 연결된 비공개 데이터를 정리합니다. 이 메서드는 필수이지만, 연결된 데이터가 없거나 자동으로 정리된다면 아무 일도 하지 않아도 됩니다.

```text
void (*ReScanCustomScan) (CustomScanState *node);
```

현재 스캔을 처음으로 되감고 릴레이션을 다시 스캔할 준비를 합니다.

```text
void (*MarkPosCustomScan) (CustomScanState *node);
```

이후에 `RestrPosCustomScan` 콜백으로 복원할 수 있도록 현재 스캔 위치를 저장합니다. 이 콜백은 선택 사항이며, `CUSTOMPATH_SUPPORT_MARK_RESTORE` 플래그가 설정된 경우에만 제공하면 됩니다.

```text
void (*RestrPosCustomScan) (CustomScanState *node);
```

`MarkPosCustomScan` 콜백이 저장한 이전 스캔 위치를 복원합니다. 이 콜백은 선택 사항이며, `CUSTOMPATH_SUPPORT_MARK_RESTORE` 플래그가 설정된 경우에만 제공하면 됩니다.

```text
Size (*EstimateDSMCustomScan) (CustomScanState *node,
                               ParallelContext *pcxt);
```

병렬 작업에 필요한 동적 공유 메모리의 양을 추정합니다. 이 값은 실제로 사용될 양보다 클 수 있지만 작아서는 안 됩니다. 반환 값의 단위는 바이트입니다. 이 콜백은 선택 사항이며, 이 사용자 정의 스캔 제공자가 병렬 실행을 지원하는 경우에만 제공하면 됩니다.

```text
void (*InitializeDSMCustomScan) (CustomScanState *node,
                                 ParallelContext *pcxt,
                                 void *coordinate);
```

병렬 작업에 필요한 동적 공유 메모리를 초기화합니다. `coordinate`는 크기가 `EstimateDSMCustomScan`의 반환 값과 같은 공유 메모리 영역을 가리킵니다. 이 콜백은 선택 사항이며, 이 사용자 정의 스캔 제공자가 병렬 실행을 지원하는 경우에만 제공하면 됩니다.

```text
void (*ReInitializeDSMCustomScan) (CustomScanState *node,
                                   ParallelContext *pcxt,
                                   void *coordinate);
```

사용자 정의 스캔 플랜 노드를 다시 스캔하려고 할 때 병렬 작업에 필요한 동적 공유 메모리를 다시 초기화합니다. 이 콜백은 선택 사항이며, 이 사용자 정의 스캔 제공자가 병렬 실행을 지원하는 경우에만 제공하면 됩니다. 권장되는 방식은 이 콜백이 공유 상태만 재설정하고 `ReScanCustomScan` 콜백은 로컬 상태만 재설정하는 것입니다. 현재 이 콜백은 `ReScanCustomScan`보다 먼저 호출되지만, 그 순서에 의존하지 않는 것이 가장 좋습니다.

```text
void (*InitializeWorkerCustomScan) (CustomScanState *node,
                                    shm_toc *toc,
                                    void *coordinate);
```

`InitializeDSMCustomScan` 중에 리더가 설정한 공유 상태를 기반으로 병렬 워커의 로컬 상태를 초기화합니다. 이 콜백은 선택 사항이며, 이 사용자 정의 스캔 제공자가 병렬 실행을 지원하는 경우에만 제공하면 됩니다.

```text
void (*ShutdownCustomScan) (CustomScanState *node);
```

노드가 끝까지 실행되지 않을 것으로 예상될 때 리소스를 해제합니다. 모든 경우에 호출되는 것은 아니며, 때로는 이 함수가 먼저 호출되지 않은 채 `EndCustomScan`이 호출될 수 있습니다. 병렬 쿼리가 사용하는 DSM 세그먼트는 이 콜백이 호출된 직후에 삭제되므로, DSM 세그먼트가 사라지기 전에 어떤 동작을 수행하려는 사용자 정의 스캔 제공자는 이 메서드를 구현해야 합니다.

```text
void (*ExplainCustomScan) (CustomScanState *node,
                           List *ancestors,
                           ExplainState *es);
```

사용자 정의 스캔 플랜 노드의 `EXPLAIN`에 대한 추가 정보를 출력합니다. 이 콜백은 선택 사항입니다. 대상 목록과 스캔 릴레이션처럼 `ScanState`에 저장된 공통 데이터는 이 콜백이 없어도 표시되지만, 이 콜백을 사용하면 추가적인 비공개 상태를 표시할 수 있습니다.

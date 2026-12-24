<!-- 원문: https://www.postgresql.org/docs/19/index-cost-estimation.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 63.6. 인덱스 비용 추정 함수 {#INDEX-COST-ESTIMATION}

`amcostestimate` 함수에는 인덱스에 사용할 수 있다고 판단된 WHERE 절과 ORDER BY 절의 목록을 포함하여, 가능한 인덱스 스캔을 설명하는 정보가 주어집니다. 이 함수는 인덱스에 접근하는 비용의 추정치와 WHERE 절의 선택도(즉 인덱스 스캔 중에 가져올 부모 테이블 행의 비율) 추정치를 반환해야 합니다. 간단한 경우 비용 추정기의 작업은 거의 모두 옵티마이저의 표준 루틴을 호출하여 수행할 수 있습니다. `amcostestimate` 함수를 두는 목적은 표준 추정치를 개선할 수 있는 경우에 인덱스 접근 메서드가 인덱스 유형별 지식을 제공할 수 있게 하는 것입니다.

각 `amcostestimate` 함수의 시그니처는 다음과 같아야 합니다.

```text
void
amcostestimate (PlannerInfo *root,
                IndexPath *path,
                double loop_count,
                Cost *indexStartupCost,
                Cost *indexTotalCost,
                Selectivity *indexSelectivity,
                double *indexCorrelation,
                double *indexPages);
```

처음 세 매개변수는 입력입니다.

`root`
:   처리 중인 쿼리에 대한 플래너의 정보입니다.

`path`
:   고려 중인 인덱스 접근 경로입니다. 비용과 선택도 값을 제외한 모든 필드가 유효합니다.

`loop_count`
:   비용 추정에 고려해야 하는 인덱스 스캔의 반복 횟수입니다. 중첩 루프 조인의 안쪽에 사용할 매개변수화된 스캔을 고려할 때 보통 1보다 큽니다. 비용 추정치는 여전히 단 한 번의 스캔에 대한 것이어야 한다는 점에 유의하세요. `loop_count`가 더 크다는 것은 여러 스캔에 걸친 캐싱 효과를 어느 정도 감안하는 것이 적절할 수 있음을 의미합니다.

마지막 다섯 매개변수는 참조로 전달되는 출력입니다.

`*indexStartupCost`
:   인덱스 시작 처리 비용으로 설정합니다

`*indexTotalCost`
:   인덱스 처리의 총비용으로 설정합니다

`*indexSelectivity`
:   인덱스 선택도로 설정합니다

`*indexCorrelation`
:   인덱스 스캔 순서와 기반 테이블 순서 사이의 상관 계수로 설정합니다

`*indexPages`
:   인덱스 리프 페이지 수로 설정합니다

비용 추정 함수는 플래너/옵티마이저의 내부 자료 구조에 접근해야 하므로, SQL이나 사용 가능한 절차적 언어가 아니라 C로 작성해야 한다는 점에 유의하세요.

인덱스 접근 비용은 `src/backend/optimizer/path/costsize.c`에서 사용하는 매개변수로 계산해야 합니다. 순차 디스크 블록 가져오기의 비용은 `seq_page_cost`이고, 비순차 가져오기의 비용은 `random_page_cost`이며, 인덱스 행 하나를 처리하는 비용은 보통 `cpu_index_tuple_cost`로 잡아야 합니다. 또한 인덱스 처리 중에 호출되는 비교 연산자(특히 인덱스 조건 자체의 평가)에 대해 `cpu_operator_cost`의 적절한 배수를 부과해야 합니다.

접근 비용에는 인덱스 자체를 스캔하는 것과 관련된 모든 디스크 및 CPU 비용이 포함되어야 하지만, 인덱스가 식별한 부모 테이블 행을 가져오거나 처리하는 비용은 포함하지 *않아야* 합니다.

"시작 비용"은 첫 번째 행을 가져오기 시작하기 전에 지출해야 하는, 총 스캔 비용의 일부입니다. 대부분의 인덱스에서는 0으로 잡을 수 있지만, 시작 비용이 큰 인덱스 유형은 0이 아닌 값으로 설정할 수 있습니다.

`indexSelectivity`는 인덱스 스캔 중에 가져올 것으로 추정되는 부모 테이블 행의 비율로 설정해야 합니다. 손실 쿼리의 경우 이 값은 보통 주어진 조건을 실제로 통과하는 행의 비율보다 높습니다.

`indexCorrelation`은 인덱스 순서와 테이블 순서 사이의 상관관계(-1.0에서 1.0 사이)로 설정해야 합니다. 이는 부모 테이블에서 행을 가져오는 비용의 추정치를 조정하는 데 사용됩니다.

`indexPages`는 리프 페이지 수로 설정해야 합니다. 이는 병렬 인덱스 스캔의 워커 수를 추정하는 데 사용됩니다.

`loop_count`가 1보다 크면, 반환되는 숫자는 인덱스 스캔 한 번에 대해 예상되는 평균이어야 합니다.

**비용 추정**

일반적인 비용 추정기는 다음과 같이 진행됩니다.

1.  주어진 조건을 기반으로 방문할 부모 테이블 행의 비율을 추정하여 반환합니다. 인덱스 유형별 지식이 없으면 표준 옵티마이저 함수 `clauselist_selectivity()`를 사용하세요.

    ```text
    *indexSelectivity = clauselist_selectivity(root, path->indexquals,
                                               path->indexinfo->rel->relid,
                                               JOIN_INNER, NULL);
    ```

2.  스캔 중에 방문할 인덱스 행의 수를 추정합니다. 많은 인덱스 유형에서 이는 `indexSelectivity`에 인덱스의 행 수를 곱한 것과 같지만, 그보다 많을 수도 있습니다. (페이지와 행 단위의 인덱스 크기는 `path->indexinfo` 구조체에서 구할 수 있습니다.)

3.  스캔 중에 가져올 인덱스 페이지의 수를 추정합니다. 이는 단순히 `indexSelectivity`에 페이지 단위의 인덱스 크기를 곱한 것일 수 있습니다.

4.  인덱스 접근 비용을 계산합니다. 일반적인 추정기는 다음과 같이 할 수 있습니다.

    ```text
    /*
     * Our generic assumption is that the index pages will be read
     * sequentially, so they cost seq_page_cost each, not random_page_cost.
     * Also, we charge for evaluation of the indexquals at each index row.
     * All the costs are assumed to be paid incrementally during the scan.
     */
    cost_qual_eval(&index_qual_cost, path->indexquals, root);
    *indexStartupCost = index_qual_cost.startup;
    *indexTotalCost = seq_page_cost * numIndexPages +
        (cpu_index_tuple_cost + index_qual_cost.per_tuple) * numIndexTuples;
    ```

    하지만 위의 방법은 반복되는 인덱스 스캔에 걸친 인덱스 읽기의 분할 상환을 고려하지 않습니다.

5.  인덱스 상관관계를 추정합니다. 단일 필드에 대한 단순한 순서 있는 인덱스의 경우 pg_statistic에서 가져올 수 있습니다. 상관관계를 알 수 없으면 보수적인 추정치는 0(상관관계 없음)입니다.

비용 추정 함수의 예제는 `src/backend/utils/adt/selfuncs.c`에서 찾을 수 있습니다.

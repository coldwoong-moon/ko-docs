<!-- 원문: https://www.postgresql.org/docs/19/parallel-query.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 15장. 병렬 쿼리 {#PARALLEL-QUERY}

PostgreSQL은 쿼리에 더 빠르게 답하기 위해 여러 CPU를 활용할 수 있는 쿼리 플랜을 만들 수 있습니다. 이 기능을 병렬 쿼리라고 합니다. 현재 구현의 한계 때문이거나 직렬 쿼리 플랜보다 빠른 쿼리 플랜을 상상할 수 없기 때문에 많은 쿼리는 병렬 쿼리의 이점을 얻을 수 없습니다. 하지만 이점을 얻을 수 있는 쿼리의 경우 병렬 쿼리로 인한 속도 향상은 매우 큰 경우가 많습니다. 많은 쿼리가 병렬 쿼리를 사용할 때 두 배 넘게 빠르게 실행될 수 있고, 일부 쿼리는 네 배 또는 그 이상 빠르게 실행될 수 있습니다. 일반적으로 많은 양의 데이터에 접근하지만 사용자에게 몇 개의 행만 반환하는 쿼리가 가장 큰 이점을 얻습니다. 이 장에서는 병렬 쿼리를 사용하려는 사용자가 무엇을 예상할 수 있는지 이해할 수 있도록, 병렬 쿼리가 작동하는 방식과 사용할 수 있는 상황에 관한 몇 가지 세부 사항을 설명합니다.

**목차**

-   [15.1. 병렬 쿼리의 작동 방식](how-parallel-query-works.md)
-   [15.2. 병렬 쿼리는 언제 사용할 수 있을까?](when-can-parallel-query-be-used.md)
-   [15.3. 병렬 플랜](parallel-plans.md)
    -   [15.3.1. 병렬 스캔](parallel-plans.md#PARALLEL-SCANS)
    -   [15.3.2. 병렬 조인](parallel-plans.md#PARALLEL-JOINS)
    -   [15.3.3. 병렬 집계](parallel-plans.md#PARALLEL-AGGREGATION)
    -   [15.3.4. 병렬 Append](parallel-plans.md#PARALLEL-APPEND)
    -   [15.3.5. 병렬 플랜 팁](parallel-plans.md#PARALLEL-PLAN-TIPS)
-   [15.4. 병렬 안전성](parallel-safety.md)
    -   [15.4.1. 함수와 집계의 병렬 레이블 지정](parallel-safety.md#PARALLEL-LABELING)

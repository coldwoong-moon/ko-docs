<!-- 원문: https://www.postgresql.org/docs/19/planner-stats-details.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 69장. 플래너가 통계를 사용하는 방법 {#PLANNER-STATS-DETAILS}

이 장은 [14.1절](using-explain.md)과 [14.2절](planner-stats.md)에서 다룬 내용을 바탕으로, 쿼리의 각 부분이 반환할 수 있는 행 수를 추정하기 위해 플래너가 시스템 통계를 사용하는 방법에 관한 몇 가지 추가 세부 사항을 보여 줍니다. 이는 계획 과정의 중요한 부분으로, 비용 계산을 위한 원자료의 상당 부분을 제공합니다.

이 장의 의도는 코드를 자세히 문서화하는 것이 아니라 작동 방식을 개괄하는 것입니다. 이는 이후에 코드를 읽고자 하는 사람의 학습 곡선을 완만하게 해 줄 것입니다.

**목차**

-   [69.1. 행 추정 예제](row-estimation-examples.md)
-   [69.2. 다변량 통계 예제](multivariate-statistics-examples.md)
    -   [69.2.1. 함수 종속성](multivariate-statistics-examples.md#FUNCTIONAL-DEPENDENCIES)
    -   [69.2.2. 다변량 N-Distinct 개수](multivariate-statistics-examples.md#MULTIVARIATE-NDISTINCT-COUNTS)
    -   [69.2.3. MCV 목록](multivariate-statistics-examples.md#MCV-LISTS)
-   [69.3. 플래너 통계와 보안](planner-stats-security.md)

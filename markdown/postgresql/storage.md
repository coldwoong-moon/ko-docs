<!-- 원문: https://www.postgresql.org/docs/19/storage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 66장. 데이터베이스 물리적 저장 구조 {#STORAGE}

이 장에서는 PostgreSQL 데이터베이스가 사용하는 물리적 저장 형식을 개략적으로 설명합니다.

**목차**

-   [66.1. 데이터베이스 파일 레이아웃](storage-file-layout.md)
-   [66.2. TOAST](storage-toast.md)
    -   [66.2.1. 행 외부 온디스크 TOAST 저장](storage-toast.md#STORAGE-TOAST-ONDISK)
    -   [66.2.2. 행 외부 인메모리 TOAST 저장](storage-toast.md#STORAGE-TOAST-INMEMORY)
-   [66.3. 여유 공간 맵](storage-fsm.md)
-   [66.4. 가시성 맵](storage-vm.md)
-   [66.5. 초기화 포크](storage-init.md)
-   [66.6. 데이터베이스 페이지 레이아웃](storage-page-layout.md)
    -   [66.6.1. 테이블 행 레이아웃](storage-page-layout.md#STORAGE-TUPLE-LAYOUT)
-   [66.7. 힙 전용 튜플(HOT)](storage-hot.md)

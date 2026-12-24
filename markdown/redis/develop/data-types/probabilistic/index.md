<!-- 원문: https://redis.io/docs/latest/develop/data-types/probabilistic/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 확률적 데이터 타입

Redis의 확률적 데이터 구조

*확률적 데이터 구조*는 개수, 빈도, 순위 같은 통계를 정확한 값이 아니라 근삿값으로 제공합니다. 근삿값은 흔한 용도 대부분에 충분하면서도 훨씬 효율적으로 계산할 수 있다는 장점이 있습니다. 시각, 위치 및 기타 민감한 데이터를 흐릿하게 만드는 것과 같은 다른 장점도 있습니다.

확률적 데이터 구조는 Redis Open Source의 일부로 제공되며 Redis Software와 Redis Cloud에서도 사용할 수 있습니다. 전체 설치 방법은 [Redis Open Source 설치](../../../operate/oss_and_stack/install/install-stack/index.md) 또는 [Redis Software 설치](https://redis.io/docs/latest/operate/rs/installing-upgrading/install/)를 참고하세요.

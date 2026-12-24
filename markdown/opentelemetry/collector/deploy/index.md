<!-- 원문: https://opentelemetry.io/docs/collector/deploy/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컬렉터 배포하기

오픈텔레메트리 컬렉터는 단일 바이너리로 이루어져 있으며, 사용 사례에 따라 여러 방식으로 배포할 수 있다. 이 절에서는 일반적인 배포 패턴과 그 사용 사례, 장단점을 설명한다. 또한 교차 환경 및 다중 백엔드 시나리오에서 컬렉터를 구성하기 위한 모범 사례도 제공한다. 배포와 관련된 보안 고려 사항은 [컬렉터 호스팅 모범 사례][security]를 참고한다.

## 추가 자료 {#추가-자료}

- KubeCon NA 2021 발표 [OpenTelemetry Collector Deployment Patterns][y-patterns]
    - 발표에 딸린 [배포 패턴][gh-patterns]

[security]: ../../security/hosting-best-practices.md
[gh-patterns]: https://github.com/jpkrohling/opentelemetry-collector-deployment-patterns/
[y-patterns]: https://www.youtube.com/watch?v=WhRrwSHDBFs

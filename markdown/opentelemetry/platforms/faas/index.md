<!-- 원문: https://opentelemetry.io/docs/platforms/faas/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 서비스형 함수(Functions as a Service)

서비스형 함수(FaaS)는 [클라우드 네이티브 앱][cloud native apps]을 위한 중요한 서버리스 컴퓨팅 플랫폼이다. 하지만 플랫폼의 특이점 때문에 이러한 애플리케이션의 모니터링 지침과 요구 사항은 일반적으로 쿠버네티스나 가상 머신에서 실행되는 애플리케이션과 약간 다르다.

FaaS 문서에서 처음에 다루는 벤더 범위는 Microsoft Azure, Google Cloud Platform(GCP), Amazon Web Services(AWS)다. AWS 함수는 Lambda라고도 한다.

## 커뮤니티 자산 {#커뮤니티-자산}

오픈텔레메트리 커뮤니티는 현재 애플리케이션을 자동 계측할 수 있는 미리 빌드된 Lambda 계층을 제공하며, 애플리케이션을 수동 또는 자동으로 계측할 때 사용할 수 있는 독립 실행형 컬렉터 Lambda 계층 옵션도 제공한다.

릴리스 상태는 [OpenTelemetry-Lambda 저장소](https://github.com/open-telemetry/opentelemetry-lambda)에서 추적할 수 있다.

[cloud native apps]: https://glossary.cncf.io/cloud-native-apps/

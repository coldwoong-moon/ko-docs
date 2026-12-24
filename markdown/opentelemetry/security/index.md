<!-- 원문: https://opentelemetry.io/docs/security/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 보안

이 섹션에서는 오픈텔레메트리 프로젝트가 취약점을 공개하고 사고에 대응하는 방법을 알아보고, 관측 가능성 데이터를 안전하게 수집하고 전송하기 위해 할 수 있는 일을 살펴본다.

## CVE(Common Vulnerabilities and Exposures) {#cvecommon-vulnerabilities-and-exposures}

모든 저장소의 CVE는 [Common Vulnerabilities and Exposures](cve.md)를 참고한다.

## 사고 대응 {#사고-대응}

취약점을 보고하는 방법이나 사고 대응이 처리되는 방식은 [커뮤니티 사고 대응 지침](security-response.md)에서 알아본다.

## 컬렉터 보안 {#컬렉터-보안}

오픈텔레메트리 컬렉터를 설정할 때는 호스팅 인프라와 컬렉터 구성 모두에 보안 모범 사례를 적용하는 것을 고려한다. 안전한 컬렉터를 실행하면 다음과 같은 도움이 된다.

- 개인 식별 정보(PII), 애플리케이션별 데이터, 네트워크 트래픽 패턴처럼 포함되어서는 안 되지만 포함될 수도 있는 민감한 정보가 담긴 텔레메트리를 보호한다.
- 텔레메트리를 신뢰할 수 없게 만들고 사고 대응을 방해하는 데이터 변조를 방지한다.
- 데이터 개인 정보 보호 및 보안 규정을 준수한다.
- 서비스 거부(DoS) 공격을 방어한다.

컬렉터의 인프라를 보호하는 방법은 [호스팅 모범 사례](hosting-best-practices.md)를 참고한다.

컬렉터를 안전하게 구성하는 방법은 [구성 모범 사례](config-best-practices.md)를 참고한다.

컬렉터 컴포넌트 개발자는 [보안 모범 사례](https://github.com/open-telemetry/opentelemetry-collector/blob/main/docs/security-best-practices.md)를 참고한다.

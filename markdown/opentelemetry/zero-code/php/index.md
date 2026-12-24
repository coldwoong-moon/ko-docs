<!-- 원문: https://opentelemetry.io/docs/zero-code/php/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# PHP 제로 코드 계측

오픈텔레메트리는 PHP용으로 두 가지 제로 코드 계측 접근 방식을 제공한다.

| | [자동 계측](https://opentelemetry.io/docs/zero-code/php/auto/) | [PHP Distro](https://opentelemetry.io/docs/zero-code/php/distro/) |
| --- | --- | --- |
| **설치** | Composer + PECL 확장 | OS 패키지(`deb`, `rpm`, `apk`) |
| **플랫폼** | Linux, macOS, Windows | Linux만 |
| **설정** | Composer 오토로딩 | 패키지 설치 후 PHP 재시작 |
| **제어** | 완전한 수동 제어 | 정해진 방침에 따른 기본값 |
| **적합한 환경** | 유연한 환경, 사용자 정의 구성 | 프로덕션 Linux 배포 |

## 자동 계측을 선택하는 경우 {#자동-계측을-선택하는-경우}

다음에 해당하면 [PHP 제로 코드 자동 계측](https://opentelemetry.io/docs/zero-code/php/auto/)을 사용한다.

- 이미 Composer를 사용한다.
- macOS나 Windows에서 실행해야 한다.
- 계측과 구성을 최대한 제어하고 싶다.

## PHP Distro를 선택하는 경우 {#php-distro를-선택하는-경우}

다음에 해당하면 [OpenTelemetry PHP Distro](https://opentelemetry.io/docs/zero-code/php/distro/)를 사용한다.

- Linux에 배포하며 패키지로 관리되는 설치(`deb`, `rpm`, `apk`)를 원한다.
- 애플리케이션 코드나 Composer를 건드리지 않고 제로 코드로 도입해야 한다.
- 프로덕션에 맞게 조정된 기본값(백그라운드 내보내기, 추론된 스팬, OpAMP)을 원한다.

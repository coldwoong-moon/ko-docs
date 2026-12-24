<!-- 원문: https://arize.com/docs/phoenix/settings/api-keys | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# API 키

Phoenix는 세 가지 유형의 인증 자격 증명인 **시스템 API 키, 사용자 API 키, 관리자 비밀**을 제공합니다

## 시스템 API 키

시스템 키는 특정 사용자가 아니라 전체 시스템을 대신하는 작업을 인증합니다. 이 키의 특징은 다음과 같습니다.

* 관리자만 만들 수 있습니다

* 만든 관리자에게 묶이지 않습니다

* 만든 관리자가 삭제되어도 유지됩니다

* 사용자 작업이 관련되지 않은 Phoenix와의 자동화된/프로그래밍 방식 상호작용(예: REST API 쿼리)에 권장됩니다

![System API Keys 테이블이 있는 API Keys 설정 페이지. otel-collector와 ci-experiments 키가 설명 및 생성 날짜와 함께 나열되어 있고 System Key 버튼이 있습니다](../../../phoenix/img/assets_images_phoenix-docs-images_settings_settings-api-keys-2026-12.webp)

*관리자는 Settings → API Keys에서 시스템 키를 관리합니다*

## 사용자 API 키

사용자 API 키는 특정 사용자를 대신하는 작업을 인증합니다. 이 키의 특징은 다음과 같습니다.

* 만든 사용자와 연결되며 그 사용자를 대신해 동작합니다

* 소유한 사용자가 보고 삭제할 수 있습니다

* 사용자 계정이 삭제되면 자동으로 삭제됩니다

* 개인적인 용도(예: 노트북에서 실험 실행)에 이상적입니다

## 관리자 비밀

관리자 비밀은 다음과 같은 특수한 인증 토큰입니다.

* API 키의 대안으로 사용할 수 있습니다

* 첫 번째 시스템 사용자로 인증합니다

* 다음 요구 사항을 충족해야 합니다.

    * 최소 32자 이상

    * 숫자와 소문자를 각각 하나 이상 포함

    * `PHOENIX_SECRET`과 달라야 함

    * `PHOENIX_SECRET`이 설정되어 있지 않으면 설정할 수 없음

이 키는 특히 다음 용도에 유용합니다.

* REST API로 Phoenix 프로비저닝하기

* Phoenix를 사이드카 애플리케이션으로 배포하기

* 로그인하지 않고 트레이스, 데이터셋 등을 보내기 위한 인증을 프로그램으로 생성하기

이 비밀은 `PHOENIX_ADMIN_SECRET` 환경 변수로 설정합니다.

!!! danger

    시스템 키를 만든 뒤에는 배포에서 이 값을 제거하는 것이 좋습니다.

## 키 만료

시스템 API 키와 사용자 API 키는 모두 만료 날짜를 지원합니다. 만료를 설정하면 다음과 같은 효과가 있습니다.

* 특정 작업이나 기간으로 접근 제한

* 자동 키 교체를 통한 보안 지원

* 자격 증명 유출 위험 감소

## 다음 단계

- [텔레메트리 설정하기](../tracing/how-to-tracing/setup-tracing/setup-using-phoenix-otel.md): 애플리케이션이 트레이스를 보낼 때 `PHOENIX_API_KEY`를 설정합니다.
- [접근 제어(RBAC)](access-control-rbac.md): 각 역할이 API 키로 할 수 있는 일입니다.

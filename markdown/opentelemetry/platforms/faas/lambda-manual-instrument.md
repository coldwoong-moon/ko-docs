<!-- 원문: https://opentelemetry.io/docs/platforms/faas/lambda-manual-instrument/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Lambda 수동 계측

Lambda 자동 계측 문서에서 다루지 않는 언어에 대해서는 커뮤니티에 독립형 계측 레이어가 없다.

사용자는 선택한 언어의 일반 계측 지침을 따르고, 데이터를 제출하기 위해 컬렉터 Lambda 레이어를 추가해야 한다.

## OTel 컬렉터 Lambda 레이어의 ARN 추가하기 {#otel-컬렉터-lambda-레이어의-arn-추가하기}

애플리케이션에 레이어를 추가하고 컬렉터를 구성하려면 [컬렉터 Lambda 레이어 지침](lambda-collector.md)을 참고한다. 이것을 먼저 추가하는 것을 권장한다.

## OTel로 Lambda 계측하기 {#otel로-lambda-계측하기}

애플리케이션을 수동으로 계측하는 방법은 [언어별 계측 지침](../../languages/index.md)을 살펴본다.

## Lambda 게시하기 {#lambda-게시하기}

Lambda의 새 버전을 게시해 새로운 변경 사항과 계측을 배포한다.

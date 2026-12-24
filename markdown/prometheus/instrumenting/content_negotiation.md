<!-- 원문: https://prometheus.io/docs/instrumenting/content_negotiation/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 스크레이프 프로토콜 콘텐츠 협상

## 초록

이 문서는 Prometheus가 타깃에서 메트릭을 스크레이프할 때 사용하는 프로토콜 협상 메커니즘을 명시합니다. Accept 헤더 형식, 지원되는 콘텐츠 타입, 메트릭 노출에 사용할 수 있는 최선의 형식을 결정하는 협상 과정을 정의합니다.

## 소개

Prometheus는 텍스트 기반 형식과 바이너리 protobuf 형식을 포함해 메트릭을 스크레이프하기 위한 여러 형식을 지원합니다. 타깃은 Accept 헤더의 값에 따라 응답에 사용할 수 있는 최선의 콘텐츠 타입을 선택합니다.

## 프로토콜 타입

### 지원되는 프로토콜

Prometheus는 다음 프로토콜을 지원합니다.

1. `PrometheusProto` - 바이너리 protobuf 형식
2. `PrometheusText0.0.4` - Prometheus 텍스트 형식 버전 0.0.4
3. `PrometheusText1.0.0` - Prometheus 텍스트 형식 버전 1.0.0
4. `OpenMetricsText0.0.1` - OpenMetrics 텍스트 형식 버전 0.0.1
5. `OpenMetricsText1.0.0` - OpenMetrics 텍스트 형식 버전 1.0.0

### 프로토콜 헤더

각 프로토콜은 특정 MIME 타입 및 버전과 연결되어야 합니다(MUST).

| 프로토콜             | MIME 타입                       | 매개변수                                                 |
| -------------------- | ------------------------------- | ---------------------------------------------------------- |
| PrometheusProto      | application/vnd.google.protobuf | proto=io.prometheus.client.MetricFamily;encoding=delimited |
| PrometheusText0.0.4  | text/plain                      | version=0.0.4                                              |
| PrometheusText1.0.0  | text/plain                      | version=1.0.0                                              |
| OpenMetricsText0.0.1 | application/openmetrics-text    | version=0.0.1                                              |
| OpenMetricsText1.0.0 | application/openmetrics-text    | version=1.0.0                                              |

## Accept 헤더 구성

Accept 헤더는 Prometheus가 지원하는 형식을 나타내기 위해 Prometheus가 구성합니다.

### 기본 형식

Accept 헤더는 다음과 같이 구성해야 합니다(MUST).

1. 타깃이 지원하는 각 프로토콜에 대해:
    - 프로토콜의 MIME 타입과 매개변수를 지정해야 합니다(MUST).
    - protobuf 프로토콜의 경우 "delimited" 인코딩을 지정해야 합니다(MUST).
    - PrometheusText1.0.0과 OpenMetricsText1.0.0의 경우 이스케이프 방식 매개변수를 덧붙여야 합니다(SHOULD).
    - 품질 값(q) 매개변수를 덧붙여야 합니다(SHOULD).
2. 가장 낮은 품질 값을 가진 포괄적인 `*/*`를 덧붙여야 합니다(SHOULD).

### 품질 값

품질 값은 Accept 헤더에서 프로토콜의 위치에 따라 내림차순으로 할당해야 합니다(SHOULD).

- 첫 번째 프로토콜: q=0.{n+1}
- 두 번째 프로토콜: q=0.{n}
- 이후도 마찬가지이며, 여기서 n은 지원되는 프로토콜의 수입니다.

### 이스케이프 방식

PrometheusText1.0.0과 OpenMetricsText1.0.0 프로토콜의 경우 Accept 헤더에 이스케이프 방식 매개변수 `escaping=<scheme>`이 포함되어야 합니다(SHOULD).

여기서 `<scheme>`은 다음 중 하나여야 합니다(MUST).

- `allow-utf-8`
- `underscores`
- `dots`
- `values`

이스케이프 방식이 작동하는 방법에 대한 자세한 내용은 [이스케이프 방식](escaping_schemes.md) 명세를 참고하세요.

### 압축

Accept-Encoding 헤더는 다음과 같이 설정해야 합니다(SHOULD).

- 압축이 활성화된 경우 `gzip`
- 압축이 비활성화된 경우 `identity`

## 형식 선택

스크레이프 타깃은 Prometheus가 생성한 Accept 헤더의 프로토콜 목록을 기반으로 적절한 Content-Type을 선택하기 위해 다음 과정을 사용해야 합니다(SHOULD).

1. Accept 헤더에서 Prometheus가 지원하는 가중치가 가장 높은 프로토콜을 사용해야 합니다(MUST).
2. 지원되는 프로토콜이 없으면 타깃은 사용자가 설정한 대체 스크레이프 프로토콜을 사용할 수 있습니다(MAY).
3. 대체 프로토콜이 지정되지 않으면 타깃은 최후의 수단으로 PrometheusText0.0.4를 사용해야 합니다(MUST).

## Content-Type 응답

타깃은 허용되는 형식 중 하나와 일치하는 Content-Type 헤더로 응답해야 합니다(SHOULD). Content-Type 헤더에는 다음이 포함되어야 합니다(MUST).

1. 적절한 MIME 타입
2. 버전 매개변수
3. 버전 1.0.0 이상의 텍스트 형식인 경우 이스케이프 방식 매개변수

## 보안 고려 사항

1. 타깃은 잠재적인 인젝션 공격을 막기 위해 Accept 헤더의 유효성을 검사해야 합니다(MUST).
2. 프로토콜 혼동을 막기 위해 이스케이프 방식 매개변수의 유효성을 검사해야 합니다(MUST).
3. MIME 타입 혼동을 막기 위해 Content-Type 헤더를 적절히 정제해야 합니다(MUST).

## 예제

### 기본 Accept 헤더

```
Accept: application/openmetrics-text;version=1.0.0;escaping=allow-utf-8;q=0.5,application/openmetrics-text;version=0.0.1;q=0.4,text/plain;version=1.0.0;escaping=allow-utf-8;q=0.3,text/plain;version=0.0.4;q=0.2,/;q=0.1
```

### Protobuf 우선 Accept 헤더

```
Accept: application/vnd.google.protobuf;proto=io.prometheus.client.MetricFamily;encoding=delimited;q=0.5,application/
openmetrics-text;version=1.0.0;escaping=allow-utf-8;q=0.4,application/openmetrics-text;version=0.0.1;q=0.3,text/plain;version=1.0.0;escaping=allow-utf-8;q=0.2,text/plain;version=0.0.4;q=0.1,/;q=0.0
```

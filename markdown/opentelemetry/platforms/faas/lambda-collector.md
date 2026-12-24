<!-- 원문: https://opentelemetry.io/docs/platforms/faas/lambda-collector/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# Lambda 컬렉터 구성

오픈텔레메트리 커뮤니티는 사용자에게 최대한의 유연성을 제공하기 위해 계측 계층과 별도의 Lambda 계층으로 컬렉터를 제공한다. 이는 계측과 컬렉터를 함께 묶어 제공하는 현재의 AWS Distribution of OpenTelemetry(ADOT) 구현과 다르다.

## OTel 컬렉터 Lambda 계층의 ARN 추가 {#otel-컬렉터-lambda-계층의-arn-추가}

애플리케이션을 계측했으면, 데이터를 수집하여 선택한 백엔드로 제출하도록 컬렉터 Lambda 계층을 추가해야 한다.

[가장 최근의 컬렉터 계층 릴리스](https://github.com/open-telemetry/opentelemetry-lambda/releases)를 찾아, `<region>` 태그를 Lambda가 있는 리전으로 변경한 후 해당 ARN을 사용한다.

참고: Lambda 계층은 리전별 리소스이므로 게시된 리전에서만 사용할 수 있다. 반드시 Lambda 함수와 같은 리전의 계층을 사용한다. 커뮤니티는 사용 가능한 모든 리전에 계층을 게시한다.

## OTel 컬렉터 구성 {#otel-컬렉터-구성}

OTel 컬렉터 Lambda 계층의 구성은 오픈텔레메트리 표준을 따른다.

기본적으로 OTel 컬렉터 Lambda 계층은 config.yaml을 사용한다.

### 선호하는 백엔드의 환경 변수 설정 {#선호하는-백엔드의-환경-변수-설정}

Lambda 환경 변수 설정에서 인증 토큰을 담을 새 변수를 생성한다.

### 기본 익스포터 업데이트 {#기본-익스포터-업데이트}

`config.yaml` 파일에 선호하는 익스포터가 아직 없으면 추가한다. 이전 단계에서 액세스 토큰용으로 설정한 환경 변수를 사용하여 익스포터를 구성한다.

**익스포터에 환경 변수를 설정하지 않으면 기본 구성은 debug 익스포터를 사용한 데이터 방출만 지원한다.** 기본 구성은 다음과 같다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: '0.0.0.0:4317'
      http:
        endpoint: '0.0.0.0:4318'

exporters:
  # NOTE: Prior to v0.86.0 use `logging` instead of `debug`.
  debug:
    verbosity: detailed

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [debug]
    metrics:
      receivers: [otlp]
      exporters: [debug]
  telemetry:
    metrics:
      address: localhost:8888
```

## Lambda 게시 {#lambda-게시}

변경 사항을 활성화하려면 Lambda의 새 버전을 게시한다.

## 고급 OTel 컬렉터 구성 {#고급-otel-컬렉터-구성}

사용자 정의 구성에 지원되는 사용 가능한 컴포넌트 목록은 여기에서 확인한다. 디버깅을 활성화하려면 구성 파일을 사용하여 로그 수준을 debug로 설정할 수 있다. 아래 예시를 참고한다.

### 선호하는 Confmap 프로바이더 선택 {#선호하는-confmap-프로바이더-선택}

OTel Lambda 계층은 `file`, `env`, `yaml`, `http`, `https`, `s3` 유형의 confmap 프로바이더를 지원한다. 다른 Confmap 프로바이더를 사용하여 OTel 컬렉터 구성을 사용자 정의하려면 [Amazon Distribution of OpenTelemetry Confmap 프로바이더 문서](https://aws-otel.github.io/docs/components/confmap-providers#confmap-providers-supported-by-the-adot-collector)에서 자세한 내용을 참고한다.

### 사용자 정의 구성 파일 생성 {#사용자-정의-구성-파일-생성}

다음은 루트 디렉터리에 있는 `collector.yaml`의 샘플 구성 파일이다.

```yaml
#collector.yaml in the root directory
#Set an environment variable 'OPENTELEMETRY_COLLECTOR_CONFIG_URI' to '/var/task/collector.yaml'

receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 'localhost:4317'
      http:
        endpoint: 'localhost:4318'

exporters:
  # NOTE: Prior to v0.86.0 use `logging` instead of `debug`.
  debug:
  awsxray:

service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [awsxray]
    metrics:
      receivers: [otlp]
      exporters: [debug]
  telemetry:
    metrics:
      address: localhost:8888
```

### 환경 변수를 사용하여 사용자 정의 구성 파일 매핑 {#환경-변수를-사용하여-사용자-정의-구성-파일-매핑}

confmap 프로바이더를 통해 컬렉터 구성을 설정했으면, Lambda 함수에 환경 변수 `OPENTELEMETRY_COLLECTOR_CONFIG_URI`를 생성하고 confmap 프로바이더를 기준으로 한 구성 경로를 값으로 설정한다. 예를 들어 file configmap 프로바이더를 사용한다면 값을 `/var/task/<path>/<to>/<filename>`으로 설정한다. 이렇게 하면 확장에 컬렉터 구성을 찾을 위치를 알려 주게 된다.

#### CLI를 사용한 사용자 정의 컬렉터 구성 {#cli를-사용한-사용자-정의-컬렉터-구성}

Lambda 콘솔이나 AWS CLI를 통해 이를 설정할 수 있다.

```bash
aws lambda update-function-configuration --function-name Function --environment Variables={OPENTELEMETRY_COLLECTOR_CONFIG_URI=/var/task/collector.yaml}
```

#### CloudFormation에서 구성 환경 변수 설정 {#cloudformation에서-구성-환경-변수-설정}

**CloudFormation** 템플릿을 통해서도 환경 변수를 구성할 수 있다.

```yaml
Function:
  Type: AWS::Serverless::Function
  Properties:
    ...
    Environment:
      Variables:
        OPENTELEMETRY_COLLECTOR_CONFIG_URI: /var/task/collector.yaml
```

#### S3 객체에서 구성 로드 {#s3-객체에서-구성-로드}

S3에서 구성을 로드하려면 함수에 연결된 IAM 역할에 해당 버킷에 대한 읽기 권한이 포함되어 있어야 한다.

```yaml
Function:
  Type: AWS::Serverless::Function
  Properties:
    ...
    Environment:
      Variables:
        OPENTELEMETRY_COLLECTOR_CONFIG_URI: s3://<bucket_name>.s3.<region>.amazonaws.com/collector_config.yaml
```

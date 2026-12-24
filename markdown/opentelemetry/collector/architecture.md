<!-- 원문: https://opentelemetry.io/docs/collector/architecture/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 아키텍처

오픈텔레메트리 컬렉터는 텔레메트리를 수신하고 처리하여 관측 가능성 백엔드와 같은 여러 대상으로 내보낼 수 있는 실행 파일이다.

컬렉터는 텔레메트리 데이터를 수신하고 전송하기 위한 널리 쓰이는 여러 오픈소스 프로토콜을 지원하며, 더 많은 프로토콜을 추가할 수 있는 확장 가능한 아키텍처를 제공한다.

데이터의 수신, 처리, 내보내기는 [파이프라인](#pipelines)을 통해 이루어진다. 컬렉터에 하나 이상의 파이프라인을 구성할 수 있다.

각 파이프라인은 다음을 포함한다.

- 데이터를 수집하는 [리시버](#receivers)의 집합.
- 리시버에서 데이터를 받아 처리하는 일련의 선택적 [프로세서](#processors).
- 프로세서에서 데이터를 받아 컬렉터 외부로 전송하는 [익스포터](#exporters)의 집합.

같은 리시버를 여러 파이프라인에 포함할 수 있고, 여러 파이프라인이 같은 익스포터를 포함할 수도 있다.

## 파이프라인 {#파이프라인}

파이프라인은 컬렉터에서 데이터가 따라가는 경로, 즉 수신에서 시작해 처리(또는 수정)를 거쳐 마지막으로 내보내기에 이르는 경로를 정의한다.

파이프라인은 트레이스, 메트릭, 로그의 세 가지 텔레메트리 데이터 타입에 대해 동작할 수 있다. 데이터 타입은 구성으로 정의되는 파이프라인의 속성이다. 파이프라인에 사용되는 리시버, 프로세서, 익스포터는 해당 데이터 타입을 지원해야 하며, 그렇지 않으면 구성을 로드할 때 `pipeline.ErrSignalNotSupported` 예외가 보고된다.

다음 다이어그램은 일반적인 파이프라인을 나타낸다.

```mermaid
---
title: Pipeline
---
flowchart LR
  R1(Receiver 1) --> P1[Processor 1]
  R2(Receiver 2) --> P1
  RM(...) ~~~ P1
  RN(Receiver N) --> P1
  P1 --> P2[Processor 2]
  P2 --> PM[...]
  PM --> PN[Processor N]
  PN --> FO((fan-out))
  FO --> E1[[Exporter 1]]
  FO --> E2[[Exporter 2]]
  FO ~~~ EM[[...]]
  FO --> EN[[Exporter N]]
```

파이프라인에는 하나 이상의 리시버가 있을 수 있다. 모든 리시버의 데이터는 첫 번째 프로세서로 푸시되고, 첫 번째 프로세서는 데이터를 처리한 다음 다음 프로세서로 푸시한다. 프로세서가 샘플링이나 필터링을 하는 경우에는 데이터를 버릴 수도 있다. 이 과정은 파이프라인의 마지막 프로세서가 익스포터로 데이터를 푸시할 때까지 계속된다. 각 익스포터는 각 데이터 요소의 사본을 받는다. 마지막 프로세서는 `fanoutconsumer`를 사용해 데이터를 여러 익스포터로 보낸다.

파이프라인은 구성에 있는 파이프라인 정의에 따라 컬렉터가 시작되는 동안 만들어진다.

파이프라인 구성은 일반적으로 다음과 같다.

```yaml
service:
  pipelines: # section that can contain multiple subsections, one per pipeline
    traces: # type of the pipeline
      receivers: [otlp, zipkin]
      processors: [memory_limiter]
      exporters: [otlp, zipkin]
```

앞의 예시는 두 개의 리시버, 하나의 프로세서, 두 개의 익스포터로 이루어진 트레이스 타입 텔레메트리 데이터용 파이프라인을 정의한다.

### 리시버 {#리시버}

리시버는 일반적으로 네트워크 포트에서 수신 대기하며 텔레메트리 데이터를 받는다. 스크레이퍼처럼 능동적으로 데이터를 가져올 수도 있다. 보통 하나의 리시버는 수신한 데이터를 하나의 파이프라인으로 보내도록 구성한다. 그러나 같은 리시버가 같은 수신 데이터를 여러 파이프라인으로 보내도록 구성할 수도 있다. 이렇게 하려면 여러 파이프라인의 `receivers` 키에 같은 리시버를 나열한다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: localhost:4317

service:
  pipelines:
    traces: # a pipeline of “traces” type
      receivers: [otlp]
      processors: [memory_limiter]
      exporters: [otlp]
    traces/2: # another pipeline of “traces” type
      receivers: [otlp]
      processors: [transform]
      exporters: [otlp]
```

위 예시에서 `otlp` 리시버는 같은 데이터를 파이프라인 `traces`와 파이프라인 `traces/2`로 보낸다.

> 구성에서는 `type[/name]` 형식의 복합 키 이름을 사용한다.

컬렉터가 이 구성을 로드하면 결과는 다음 다이어그램과 같다(간결함을 위해 프로세서와 익스포터의 일부는 생략했다).

```mermaid
flowchart LR
  R1("`#quot;opentelemetry-collector#quot; Receiver`") --> FO((fan-out))
  FO -->|Pipeline 'traces'| P1["`#quot;memory_limiter#quot; Processor`"]
  FO -->|Pipeline 'traces/2'| P2["`#quot;transform#quot; Processor`"]
  P1 ~~~ M1[...]
  P2 ~~~ M2[...]
```

!!! warning

    같은 리시버가 둘 이상의 파이프라인에서 참조되면, 컬렉터는 런타임에 팬아웃 소비자로 데이터를 보내는 리시버 인스턴스를 하나만 만든다. 팬아웃 소비자는 다시 각 파이프라인의 첫 번째 프로세서로 데이터를 보낸다. 리시버에서 팬아웃 소비자를 거쳐 프로세서로 이어지는 데이터 전파는 동기 함수 호출로 이루어진다. 즉, 한 프로세서가 호출을 차단하면 이 리시버에 연결된 다른 파이프라인도 같은 데이터를 수신하지 못하게 차단되고, 리시버 자체도 새로 수신한 데이터의 처리와 전달을 멈춘다.


### 익스포터 {#익스포터}

익스포터는 일반적으로 받은 데이터를 네트워크상의 목적지로 전달하지만, 다른 곳으로 데이터를 보낼 수도 있다. 예를 들어 `debug` 익스포터는 텔레메트리 데이터를 로깅 목적지에 쓴다.

구성에서는 같은 파이프라인 안에서도 같은 타입의 익스포터를 여러 개 사용할 수 있다. 예를 들어 각각 다른 OTLP 엔드포인트로 데이터를 보내는 두 개의 `otlp` 익스포터를 정의할 수 있다.

```yaml
exporters:
  otlp/1:
    endpoint: example.com:4317
  otlp/2:
    endpoint: localhost:14317
```

익스포터는 보통 하나의 파이프라인에서 데이터를 받는다. 그러나 여러 파이프라인이 같은 익스포터로 데이터를 보내도록 구성할 수 있다.

```yaml
exporters:
  otlp:
    protocols:
      grpc:
        endpoint: localhost:14250

service:
  pipelines:
    traces: # a pipeline of “traces” type
      receivers: [zipkin]
      processors: [memory_limiter]
      exporters: [otlp]
    traces/2: # another pipeline of “traces” type
      receivers: [otlp]
      processors: [transform]
      exporters: [otlp]
```

위 예시에서 `otlp` 익스포터는 파이프라인 `traces`와 파이프라인 `traces/2`에서 데이터를 받는다. 컬렉터가 이 구성을 로드하면 결과는 다음 다이어그램과 같다(간결함을 위해 프로세서와 리시버의 일부는 생략했다).

```mermaid
flowchart LR
  M1[...] ~~~ P1["`#quot;memory_limiter#quot; Processor`"]
  M2[...] ~~~ P2["`#quot;transform#quot; Processor`"]
  P1 -->|Pipeline 'traces'|E1[["`#quot;otlp#quot; Exporter`"]]
  P2 -->|Pipeline 'traces/2'|E1
```

### 프로세서 {#프로세서}

파이프라인에는 순차적으로 연결된 프로세서가 포함될 수 있다. 첫 번째 프로세서는 파이프라인에 구성된 하나 이상의 리시버에서 데이터를 받고, 마지막 프로세서는 파이프라인에 구성된 하나 이상의 익스포터로 데이터를 보낸다. 첫 번째와 마지막 사이의 모든 프로세서는 바로 앞의 프로세서 하나에서만 데이터를 받고 바로 뒤의 프로세서 하나로만 데이터를 보낸다.

프로세서는 스팬에 속성을 추가하거나 제거하는 것처럼 데이터를 전달하기 전에 변환할 수 있다. 데이터를 전달하지 않기로 결정하여 버릴 수도 있다(예: `probabilisticsampler` 프로세서). 또는 새로운 데이터를 생성할 수도 있다.

같은 프로세서 이름을 여러 파이프라인의 `processors` 키에서 참조할 수 있다. 이 경우 각 프로세서에 같은 구성이 사용되지만, 각 파이프라인은 항상 자체 프로세서 인스턴스를 갖는다. 이러한 프로세서는 각각 자체 상태를 가지며, 프로세서는 파이프라인 간에 절대 공유되지 않는다. 예를 들어 `transform` 프로세서가 여러 파이프라인에서 사용되면 각 파이프라인에 자체 transform 프로세서가 있지만, 구성에서 같은 키를 참조한다면 각 transform 프로세서는 정확히 같은 방식으로 구성된다. 다음 구성을 참고한다.

```yaml
processors:
  transform:
    error_mode: ignore
    trace_statements:
      - set(resource.attributes["namespace"],
        resource.attributes["k8s.namespace.name"])
      - delete_key(resource.attributes, "k8s.namespace.name")

service:
  pipelines:
    traces: # a pipeline of “traces” type
      receivers: [zipkin]
      processors: [transform]
      exporters: [otlp]
    traces/2: # another pipeline of “traces” type
      receivers: [otlp]
      processors: [transform]
      exporters: [otlp]
```

컬렉터가 이 구성을 로드하면 결과는 다음 다이어그램과 같다.

```mermaid
---
title: Pipeline "traces"
---
flowchart LR
  R1("`zipkin Receiver`") --> P1["`#quot;transform#quot; Processor`"]
  P1 --> E1[["`#quot;otlp#quot; Exporter`"]]
```

```mermaid
---
title: Pipeline "traces/2"
---
flowchart LR
  R1("`otlp Receiver`") --> P1["`#quot;transform#quot; Processor`"]
  P1 --> E1[["`#quot;otlp#quot; Exporter`"]]
```

각 `transform` 프로세서는 `10000`의 `send_batch_size`로 동일하게 구성되어 있지만 독립적인 인스턴스라는 점에 유의한다.

> 단일 파이프라인의 `processors` 키에서 같은 프로세서 이름을 여러 번 참조해서는 안 된다.

## 에이전트로 실행하기 {#에이전트로-실행하기}

일반적인 VM/컨테이너에서는 사용자 애플리케이션이 오픈텔레메트리 라이브러리와 함께 일부 프로세스/파드에서 실행된다. 이전에는 라이브러리가 트레이스, 메트릭, 로그의 기록, 수집, 샘플링, 집계를 모두 수행한 다음, 라이브러리 익스포터를 통해 데이터를 다른 영구 스토리지 백엔드로 내보내거나 로컬 zpages에 표시했다. 이 패턴에는 여러 단점이 있으며, 예를 들면 다음과 같다.

1. 각 오픈텔레메트리 라이브러리마다 익스포터와 zpages를 해당 언어로 다시 구현해야 한다.
2. 일부 프로그래밍 언어(예: Ruby 또는 PHP)에서는 프로세스 내에서 통계 집계를 수행하기 어렵다.
3. 오픈텔레메트리 스팬, 통계 또는 메트릭을 내보내려면 애플리케이션 사용자가 라이브러리 익스포터를 수동으로 추가하고 바이너리를 다시 배포해야 한다. 이는 인시던트가 발생하여 사용자가 오픈텔레메트리로 문제를 즉시 조사하고자 할 때 특히 어렵다.
4. 애플리케이션 사용자가 익스포터를 구성하고 초기화하는 책임을 져야 한다. 이러한 작업은 오류가 발생하기 쉬우며(예: 잘못된 자격 증명이나 모니터링 대상 리소스 설정), 사용자는 오픈텔레메트리로 자신의 코드를 “오염”시키는 것을 꺼릴 수 있다.

위 문제를 해결하기 위해 오픈텔레메트리 컬렉터를 에이전트로 실행할 수 있다. 에이전트는 VM/컨테이너에서 데몬으로 실행되며 라이브러리와 독립적으로 배포할 수 있다. 에이전트가 배포되어 실행되면 라이브러리에서 트레이스, 메트릭, 로그를 가져와 다른 백엔드로 내보낼 수 있어야 한다. 또한 에이전트가 라이브러리로 구성(예: 샘플링 확률)을 푸시하는 기능을 제공할 수도 있다. 프로세스 내에서 통계 집계를 할 수 없는 언어의 경우, 원시 측정값을 전송하고 에이전트가 집계를 수행하도록 할 수 있다.

```mermaid
flowchart LR
  subgraph S1 ["#nbsp;"]
      subgraph S2 ["#nbsp;"]
        subgraph VM [VM]
            PR["Process [Library]"] -->|Push sample spans, metrics| AB[Agent Binary]
            AB -->|Push configs| PR
        end
        subgraph K8s-pod [K8s Pod]
            AC["`App Container [Library]`"] --> AS[Agent Sidecar]
            AS --> AC
        end
        subgraph K8s-node [K8s Node]
            subgraph Pod1 [Pod]
                APP1[App] ~~~ APP2[App]
            end
            subgraph Pod2 [Pod]
                APP3[App] ~~~ APP4[App]
            end
            subgraph Pod3 [Pod]
                APP5[App] ~~~ APP6[App]
            end
            subgraph AD [Agent Daemonset]
            end
            APP1 --> AD
            APP2 --> AD
            APP4 --> AD
            APP6 --> AD
        end
      end
      subgraph Backends ["#nbsp;"]
          AB --> BE[Backend]
          AS --> PRM[Prometheus Backend]
          AS --> JA[Jaeger Backend]
          AD --> JA
      end
  end

class S2 noLines;
class VM,K8s-pod,K8s-node,Pod1,Pod2,Pod3,Backends withLines;
class PR,AB,AC,AS,APP1,APP2,APP3,APP4,APP5,APP6,AD,BE,PRM,JA nodeStyle
classDef noLines stroke:#fff,stroke-width:4px,color:#000000;
classDef withLines fill:#fff,stroke:#4f62ad,color:#000000;
classDef nodeStyle fill:#e3e8fc,stroke:#4f62ad,color:#000000;
```

> 다른 라이브러리의 개발자와 유지 관리자를 위한 안내: 특정 리시버를 추가하면 Zipkin, Prometheus 등 다른 트레이싱/모니터링 라이브러리의 트레이스, 메트릭, 로그를 받아들이도록 에이전트를 구성할 수 있다. 자세한 내용은 [리시버](#receivers)를 참고한다.

## 게이트웨이로 실행하기 {#게이트웨이로-실행하기}

오픈텔레메트리 컬렉터는 게이트웨이 인스턴스로 실행되어, 하나 이상의 에이전트나 라이브러리가 내보낸 스팬과 메트릭, 또는 지원되는 프로토콜 중 하나로 데이터를 방출하는 태스크/에이전트의 스팬과 메트릭을 수신할 수 있다. 컬렉터는 구성된 익스포터로 데이터를 보내도록 구성된다. 다음 그림은 배포 아키텍처를 요약한 것이다.

```mermaid
flowchart LR
  subgraph S1 ["#nbsp;"]
      subgraph S2 ["#nbsp;"]
        subgraph S3 ["#nbsp;"]
          subgraph VM [VM]
              PR["Process [Library]"]
          end
          subgraph K8s-pod [K8s Pod]
              AC["`App Container [Library]`"]
          end
          subgraph K8s-node [K8s Node]
              subgraph Pod1 [Pod]
                  APP1[App] ~~~ APP2[App]
              end
              subgraph Pod2 [Pod]
                  APP3[App] ~~~ APP4[App]
              end
              subgraph Pod3 [Pod]
                  APP5[App] ~~~ APP6[App]
              end
              subgraph AD [Agent Daemonset]
              end
              APP1 --> AD
              APP2 --> AD
              APP4 --> AD
              APP6 --> AD
          end
        end
        subgraph S4 ["#nbsp;"]
            PR --> OTEL["`OpenTelemetry Collector Service`"]
            AC --> OTEL
            AD --> OTEL
            OTEL ---> BE[Backend X]
        end
      end
      subgraph S5 ["#nbsp;"]
        subgraph S6 ["#nbsp;"]
            JA[Jaeger Backend]
        end
        subgraph S7 ["#nbsp;"]
            PRM[Prometheus Backend]
        end
      end
      JA ~~~ PRM
      OTEL --> JA
      OTEL --> PRM
  end

class S1,S3,S4,S5,S6,S7,S8 noLines;
class VM,K8s-pod,K8s-node,Pod1,Pod2,Pod3 withLines;
class S2 lightLines
class PR,AC,APP1,APP2,APP3,APP4,APP5,APP6,AD,OTEL,BE,JA,PRM nodeStyle
classDef noLines stroke-width:0px,color:#000000;
classDef withLines fill:#fff,stroke:#4f62ad,color:#000000;
classDef lightLines stroke:#acaeb0,color:#000000;
classDef nodeStyle fill:#e3e8fc,stroke:#4f62ad,color:#000000;
```

오픈텔레메트리 컬렉터는 리시버가 지원하는 형식 중 하나로 다른 에이전트나 클라이언트에서 데이터를 수신하는 등 다른 구성으로도 배포할 수 있다.

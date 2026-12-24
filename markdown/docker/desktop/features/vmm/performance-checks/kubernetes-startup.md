<!-- 원문: https://docs.docker.com/desktop/features/vmm/performance-checks/kubernetes-startup/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로컬 Kubernetes에 설치하는 시간 측정하기

이 점검은 로컬 Kubernetes 클러스터에 애플리케이션을 설치한 시점부터 애플리케이션이 작동할 때까지의 대기 시간을 측정합니다. Kafka와 캐시를 포함한 19개 서비스로 구성된 웹 쇼핑몰인 OpenTelemetry Demo를 사용하며, 고정된 버전의 공식 Helm 차트로 설치합니다.

이미지 다운로드는 시간 측정에서 제외됩니다. 애플리케이션을 한 번 설치하여 이미지를 노드에 풀한 다음 제거합니다. 시간을 측정하는 부분은 빈 네임스페이스에서 시작하여 실행 중인 쇼핑몰에서 구매가 성공하면 끝납니다. 구매 과정은 상품을 보고, 장바구니에 추가하고, 장바구니를 다시 읽고, 결제하는 것입니다. 파드가 준비되었다고 해서 타이머가 끝나지는 않습니다. 결제가 완료되어야 끝납니다.

결과는 머신에서의 실제 경과 시간입니다.

소요 시간을 측정하는 방법과 점검을 반복하는 방법은 [성능 점검](index.md)을 참고하세요.

## 추가 사전 요구 사항

- 측정하려는 엔진이 제공하는 단일 노드 Kubernetes 클러스터. `kubectl`이 이를 가리켜야
    합니다. 클러스터에 몇 GB의 메모리를 할당하세요. 일부가 JVM에서 실행되는 19개의
    서비스는 작은 클러스터에 들어가지 않습니다.
- `helm`, `curl`, `jq`

## 설정

1. 고정된 차트를 다운로드하고 다이제스트를 확인합니다. 다이제스트가 일치하지 않으면
    중단하세요. 공개된 수치에 사용된 차트가 아닙니다.

    ```console
    $ mkdir -p ~/perfcheck/kubernetes-startup && cd ~/perfcheck/kubernetes-startup

    $ helm repo add open-telemetry \
      https://open-telemetry.github.io/opentelemetry-helm-charts --force-update
    $ helm repo update open-telemetry
    $ helm pull open-telemetry/opentelemetry-demo --version 0.35.1

    $ echo 'cd0650001eead436ad7af3e2a1ff94ebb019039dcf0de76f49f2ce0fd5b65aee  opentelemetry-demo-0.35.1.tgz' | shasum -a 256 --check

    $ tar -xzf opentelemetry-demo-0.35.1.tgz
    ```

    Linux에서는 `shasum -a 256 --check` 대신 `sha256sum -c`를 사용합니다.

2. 시간을 측정할 결제 요청에 사용할 구매 정보를 작성합니다. 카드 번호는 데모의 테스트
    값이며 클러스터 밖으로는 아무것도 나가지 않습니다.

    ```console
    $ cat > checkout.json <<'EOF'
    {
      "email": "perfcheck@example.com",
      "address": {
        "streetAddress": "1 Benchmark Way",
        "zipCode": "94105",
        "city": "San Francisco",
        "state": "CA",
        "country": "United States"
      },
      "userCurrency": "USD",
      "creditCard": {
        "creditCardNumber": "4432-8015-6152-0454",
        "creditCardExpirationMonth": 1,
        "creditCardExpirationYear": 2039,
        "creditCardCvv": 672
      }
    }
    EOF
    ```

3. 시간을 측정하지 않는 설치와 측정하는 설치가 동일하도록 설치 옵션이 담긴 헬퍼를
    정의합니다. 이 옵션들은 구매에 사용되지 않으면서 부하를 더하는 데모의 트래픽
    생성기와 모니터링 인터페이스를 끕니다.

    ```bash
    otel_helm() {
      helm "$@" otel-demo ./opentelemetry-demo \
        --namespace perfcheck-otel --create-namespace \
        --set components.loadgenerator.enabled=false \
        --set-json 'components.flagd.sidecarContainers=[]' \
        --set grafana.enabled=false \
        --set jaeger.enabled=false \
        --set prometheus.enabled=false \
        --set opensearch.enabled=false \
        --wait --timeout 5m
    }
    ```

    차트가 올바른 애플리케이션을 기술하는지 확인합니다.

    ```console
    $ otel_helm template | grep -c '^kind: Deployment'
    19
    ```

## 점검 실행하기

1. 시간 측정과 별도로 이미지를 노드에 풀합니다. 애플리케이션을 설치하고, 제거하고,
    네임스페이스가 사라질 때까지 기다립니다. 처음 실행할 때는 몇 GB를
    다운로드합니다.

    ```console
    $ kubectl delete namespace perfcheck-otel --ignore-not-found=true --wait=true --timeout=2m
    $ otel_helm upgrade --install
    $ helm uninstall otel-demo --namespace perfcheck-otel --wait --timeout 2m
    $ kubectl delete namespace perfcheck-otel --ignore-not-found=true --wait=true --timeout=2m
    ```

    마지막 명령은 반드시 완료되어야 합니다. 아직 종료 중인 네임스페이스에 설치하면 실행이 무효가 됩니다.

2. bash 또는 zsh에서 시간을 측정할 명령을 실행합니다.

    ```console
    $ time (
      otel_helm upgrade --install || exit 1

      kubectl port-forward --namespace perfcheck-otel \
        service/frontendproxy 18080:8080 > port-forward.log 2>&1 &
      port_forward_pid=$!
      trap 'kill "$port_forward_pid" 2>/dev/null' EXIT

      attempt=0
      until curl -fsS --connect-timeout 1 --max-time 10 \
          http://127.0.0.1:18080/api/products/OLJCESPC7Z > product.json &&
          jq -e '.id == "OLJCESPC7Z"' product.json >/dev/null; do
        attempt=$((attempt + 1)); [ "$attempt" -lt 30 ] || exit 1; sleep 0.2
      done

      curl -fsS --connect-timeout 1 --max-time 10 -H 'Content-Type: application/json' \
        -d '{"item":{"productId":"OLJCESPC7Z","quantity":1},"userId":"perfcheck"}' \
        http://127.0.0.1:18080/api/cart >/dev/null &&
      curl -fsS --connect-timeout 1 --max-time 10 \
        'http://127.0.0.1:18080/api/cart?sessionId=perfcheck&currencyCode=USD' > cart.json &&
      jq -e '.items[0].productId == "OLJCESPC7Z" and .items[0].quantity == 1' cart.json >/dev/null &&
      jq --arg user_id perfcheck '. + {userId: $user_id}' checkout.json > checkout.request.json &&
      curl -fsS --connect-timeout 1 --max-time 30 -H 'Content-Type: application/json' \
        --data-binary @checkout.request.json \
        http://127.0.0.1:18080/api/checkout > checkout.response.json &&
      jq -e '.orderId != null and .shippingTrackingId != null' checkout.response.json >/dev/null
    )
    ```

3. 경과 시간을 기록합니다. 종료 상태가 0이 아니면 쇼핑몰이 끝내 사용 가능한 상태가 되지
    않은 것이며, 해당 실행은 인정되지 않습니다.

4. 실행이 유효한지 확인합니다.

    ```console
    $ jq '.orderId, .shippingTrackingId' checkout.response.json
    $ kubectl get deployment --namespace perfcheck-otel \
      --selector app.kubernetes.io/instance=otel-demo --no-headers | wc -l
    19
    ```

    첫 번째 명령의 두 값은 모두 `null`이 아니라 실제로 존재해야 합니다. 실행 중에 쇼핑몰과의 연결이 끊어지면 `port-forward.log`에서 원인을 확인할 수 있습니다. 그 실행은 유효하지 않습니다.

5. 정리합니다. 실행이 실패했더라도 정리하세요. 그러지 않으면 이 머신에서의 이후 측정이
    유효하지 않습니다.

    ```console
    $ pkill -f 'port-forward.*frontendproxy' 2>/dev/null
    $ helm uninstall otel-demo --namespace perfcheck-otel --ignore-not-found --wait --timeout 2m
    $ kubectl delete namespace perfcheck-otel --ignore-not-found=true --wait=true --timeout=2m
    ```

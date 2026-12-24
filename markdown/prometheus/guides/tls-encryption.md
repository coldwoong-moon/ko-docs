<!-- 원문: https://prometheus.io/docs/guides/tls-encryption/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# TLS 암호화로 Prometheus API와 UI 엔드포인트 보호하기

Prometheus는 Prometheus 인스턴스에 대한 연결(즉, 표현식 브라우저나 [HTTP API](../prometheus/querying/api.md)에 대한 연결)에 [전송 계층 보안](https://en.wikipedia.org/wiki/Transport_Layer_Security)(TLS) 암호화를 지원합니다. 이 연결에 TLS를 강제하려면 특정 웹 설정 파일을 만들어야 합니다.

!!! note

    이 가이드는 Prometheus 인스턴스*로* 들어오는 TLS 연결에 관한 것입니다. Prometheus 인스턴스*에서* [스크레이프 타깃](../prometheus/configuration/configuration.md#tls_config)으로 나가는 연결에 대해서도 TLS가 지원됩니다.

## 사전 요구 사항

이미 실행 중인 Prometheus 인스턴스가 있고 이를 조정하려 한다고 해 보겠습니다. 이 가이드에서는 Prometheus의 초기 설정을 다루지 않습니다.

(소유하고 있는) `example.com` 도메인에서 사용할 수 있는, TLS로 제공되는 Prometheus 인스턴스를 실행하려 한다고 해 보겠습니다.

또한 [OpenSSL](https://www.digitalocean.com/community/tutorials/openssl-essentials-working-with-ssl-certificates-private-keys-and-csrs)이나 비슷한 도구를 사용해 다음을 생성했다고 해 보겠습니다.

* `/home/prometheus/certs/example.com/example.com.crt`에 있는 SSL 인증서
* `/home/prometheus/certs/example.com/example.com.key`에 있는 SSL 키

다음 명령으로 자체 서명 인증서와 개인 키를 생성할 수 있습니다.

```bash
mkdir -p /home/prometheus/certs/example.com && cd /home/prometheus/certs/example.com
openssl req \
  -x509 \
  -newkey rsa:4096 \
  -nodes \
  -keyout example.com.key \
  -out example.com.crt
```

프롬프트에 적절한 정보를 입력하고, `Common Name` 프롬프트에는 반드시 `example.com`을 입력하세요.

## Prometheus 설정

아래는 [`web-config.yml`](../prometheus/configuration/https.md) 설정 파일 예제입니다. 이 설정을 사용하면 Prometheus가 모든 엔드포인트를 TLS 뒤에서 제공합니다.

```yaml
tls_server_config:
  cert_file: /home/prometheus/certs/example.com/example.com.crt
  key_file: /home/prometheus/certs/example.com/example.com.key
```

Prometheus가 이 설정을 사용하게 하려면 `--web.config.file` 플래그로 호출해야 합니다.

```bash
prometheus \
  --config.file=/path/to/prometheus.yml \
  --web.config.file=/path/to/web-config.yml \
  --web.external-url=https://example.com/
```

여기서 `--web.external-url=` 플래그는 선택 사항입니다.

## 테스트

`example.com` 도메인을 사용해 로컬에서 TLS를 테스트하려면 `/etc/hosts` 파일에 `example.com`을 `localhost`로 다시 라우팅하는 항목을 추가할 수 있습니다.

```
127.0.0.1     example.com
```

로컬 Prometheus 환경과 상호작용하려면 Prometheus의 웹 리스너에 설정된 포트(기본값 9090)를 사용합니다.

```bash
curl --cacert /home/prometheus/certs/example.com/example.com.crt \
  https://example.com:9090/api/v1/label/job/values
```

`--insecure` 또는 `-k` 플래그를 사용하면 인증서를 지정하지 않고 Prometheus 서버에 연결할 수 있습니다.

```bash
curl -k https://example.com:9090/api/v1/label/job/values
```

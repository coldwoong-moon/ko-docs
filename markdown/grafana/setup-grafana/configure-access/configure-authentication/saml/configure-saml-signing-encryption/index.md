<!-- 원문: https://grafana.com/docs/grafana/latest/setup-grafana/configure-access/configure-authentication/saml/configure-saml-signing-encryption/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# SAML 서명과 암호화 설정하기

Grafana는 서명된 응답과 암호화된 응답을 지원하며, 요청은 서명된 요청*만* 지원합니다.

## 인증서와 개인 키

일반적으로 인증서와 키는 IdP 메타데이터에 포함되어 있으며 필요에 따라 Grafana가 자동으로 새로 고칩니다. 하지만 IdP가 서명된 요청을 기대하는 경우에는 인증서와 개인 키를 제공해야 합니다.

SAML SSO 표준은 SP(Grafana)와 IdP 사이에 정보를 교환하는 데 비대칭 암호화를 사용합니다. 이러한 암호화를 수행하려면 공개 부분과 비공개 부분이 필요합니다. 이 경우 X.509 인증서가 공개 부분을 제공하고 개인 키가 비공개 부분을 제공합니다. 개인 키는 [PKCS#8](https://en.wikipedia.org/wiki/PKCS_8) 형식으로 발급되어야 합니다.

인증서와 키를 직접 제공하는 경우 Grafana는 `certificate`와 `private_key`를 모두 두 가지 방법으로 지정할 수 있도록 지원합니다.

- 접미사가 없으면(`certificate` 또는 `private_key`) base64로 인코딩된 파일 내용을 제공한 것으로 간주합니다.
- `_path` 접미사가 있으면(`certificate_path` 또는 `private_key_path`) Grafana는 입력된 값을 경로로 취급하고 파일 시스템에서 파일을 읽으려고 시도합니다.

!!! note

    각 설정 옵션은 한 가지 형태로만 사용할 수 있습니다. `certificate`와 `certificate_path`를 모두 사용하는 것처럼 여러 형태를 사용하면 오류가 발생합니다.

인증서와 개인 키를 설정할 때는 항상 회사의 보안 팀과 함께 작업하세요. 직접 생성해야 하는 경우(단기간 사용하거나 테스트 목적인 경우 등) 다음 예제를 사용하여 인증서와 개인 키를 생성합니다. 이 예제에는 키가 [PKCS#8](https://en.wikipedia.org/wiki/PKCS_8) 형식으로 생성되도록 하는 단계가 포함되어 있습니다.

## 서명 알고리즘

SAML 표준은 인증 요청과 로그아웃 요청처럼 보안에 중요한 메시지에 디지털 서명을 요구합니다. `signature_algorithm` 옵션을 설정하면 Grafana는 설정된 개인 키와 인증서를 사용하여 이러한 SAML 요청에 자동으로 서명합니다.

### 지원되는 알고리즘

- `rsa-sha1`: 레거시 알고리즘이며 새 배포에는 권장하지 않습니다.
- `rsa-sha256`: 대부분의 사용 사례에 권장합니다.
- `rsa-sha512`: 가장 강력한 보안을 제공하지만 성능에 영향을 줄 수 있습니다.

### 중요한 고려 사항

- 서명 알고리즘은 IdP 설정과 정확히 일치해야 합니다.
- 알고리즘이 일치하지 않으면 서명 유효성 검사가 실패합니다.
- Grafana는 서명에 `private_key` 및 `certificate` 옵션에 지정된 키와 인증서를 사용합니다.
- 새 SAML 구현에는 `rsa-sha256`을 사용할 것을 권장합니다.

## SAML 인증을 위한 개인 키 생성 예제

다음은 1년 동안 유효한 자체 서명 인증서와 개인 키를 생성하는 방법의 예입니다.

```sh
$ openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes​
```

cert.pem과 key.pem 파일을 Base64로 인코딩합니다.
(-w0 스위치는 Mac에서는 필요하지 않으며 Linux에서만 필요합니다)

```sh
$ base64 -i key.pem -o key.pem.base64
$ base64 -i cert.pem -o cert.pem.base64
```

그런 다음 base64로 인코딩된 값(`key.pem.base64, cert.pem.base64` 파일)을 `certificate`와 `private key`에 사용합니다.

제공하는 키는 다음과 같은 형태여야 합니다.

```
-----BEGIN PRIVATE KEY-----
...
...
-----END PRIVATE KEY-----
```

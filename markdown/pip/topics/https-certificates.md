<!-- 원문: https://pip.pypa.io/en/stable/topics/https-certificates.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# HTTPS 인증서

버전 1.3에 추가.

기본적으로 pip은 HTTPS로 맺는 네트워크 연결에 대해 SSL 인증서 검증을 수행합니다. 이는 패키지 다운로드에 대한 중간자 공격을 방지하기 위한 것입니다.

## 특정 인증서 저장소 사용하기

`--cert` 옵션(과 그에 해당하는 `PIP_CERT` 환경 변수)을 사용하면 pip이 사용할 다른 인증서 저장소/번들을 지정할 수 있습니다. `REQUESTS_CA_BUNDLE` 또는 `CURL_CA_BUNDLE` 환경 변수를 사용할 수도 있습니다.

특정 인증서 번들이 필요하면 [curl 프로젝트가 제공하는 Mozilla CA 번들](https://curl.se/docs/caextract.html)을 내려받을 수 있습니다.

## 시스템 인증서 저장소 사용하기

버전 24.2에 추가.

참고

v24.2 이전의 pip은 기본적으로 시스템 인증서를 사용하지 않았습니다. pip v22.2 이상에서 시스템 인증서를 사용하려면 `--use-feature=truststore` CLI 플래그를 사용하여 명시적으로 활성화해야 합니다.

기본적으로 HTTPS 연결을 검증하기 위해 certifi에 더하여 시스템 인증서를 사용합니다. 이 기능은 [truststore](https://pypi.org/project/truststore) 패키지를 통해 제공됩니다.

`truststore` 기능을 사용할 때 TLS/SSL 오류가 발생하면 pip의 이슈 트래커 대신 [truststore GitHub 이슈 트래커](https://github.com/sethmlarson/truststore/issues)에 이슈를 열어야 합니다. truststore의 유지 관리자가 문제를 진단하고 수정하는 데 도움을 줄 것입니다.

시스템 인증서를 사용하지 않으려면 pip에 `--use-deprecated=legacy-certs` 플래그를 전달하면 됩니다.

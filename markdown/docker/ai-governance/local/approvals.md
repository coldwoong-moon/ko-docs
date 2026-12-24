<!-- 원문: https://docs.docker.com/ai-governance/local/approvals/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 승인 요청에 응답하기

샌드박스가 승인이 필요한 대상에 접속하려고 하면 요청이 차단되고 `sbx`가 승인 요청을 기록합니다. 승인하면 해당 샌드박스에 그 대상이 허용되고, 무시하면 대상이 계속 차단됩니다. 승인을 요청하는 것이 로컬 정책이든 조직 정책이든 응답 방법은 같습니다.

다음 경우에 요청에 승인이 필요합니다.

- 로컬 정책: Balanced 또는 Locked Down [사전 설정](index.md#start-from-a-preset)에서 샌드박스가 어떤 규칙도 허용하거나 거부하지 않는 대상에 접속하는 경우. Open 사전 설정은 모든 대상을 허용하므로 요청이 승인을 요청하는 일이 없습니다. 이는 조직 정책이 강제되지 않을 때만 적용됩니다.
- 조직 정책: 네트워크 접근 정책이 대상을 허용하지만 먼저 승인을 요구하는 경우. 자세한 내용은 [승인이 필요한 접근](../organization/policies/network.md#approval-required-access)을 참고하세요.

거부 규칙과 일치하는 요청은 묻지 않고 차단됩니다.

## 대기 중인 승인 요청 목록 표시하기

요청에 승인이 필요하면 샌드박스는 대상 이름이 포함된 메시지를 받습니다.

```plaintext
Approval required for api.example.com.

Review and respond with:
  sbx policy approval ls
```

응답을 기다리는 대상의 목록을 표시합니다.

```console
$ sbx policy approval ls
APPROVAL                                              SANDBOX      TITLE                 DETAIL                                                                              OPTIONS
network:cWtN-4xUrNjxh4ouezcstgjrky6Rg57QfeRe3WEkyyY   my-sandbox   api.example.com:443   Protocol: TCP Resource type: domain approval required by policy "default network"   allow (Allow), dismiss (Dismiss)
```

각 항목에는 대상, 요청한 샌드박스, 승인이 필요한 이유가 표시됩니다. 조직 정책이 강제되면 위와 같이 이유에 정책 이름이 표시됩니다. 로컬 정책에서는 대상에 해당하는 허용 규칙이 없다는 것이 이유입니다. HTTP 규칙과 일치하는 요청에는 `GET api.example.com:443/v1/data`처럼 메서드와 경로도 표시됩니다.

반복된 시도는 하나의 항목으로 합쳐지므로, 샌드박스가 루프를 돌며 재시도해도 중복된 요청이 쌓이지 않고 응답할 요청 하나만 남습니다.

단일 항목의 세부 정보를 보려면 해당 ID를 `sbx policy approval inspect`에 전달합니다.

```console
$ sbx policy approval inspect network:cWtN-4xUrNjxh4ouezcstgjrky6Rg57QfeRe3WEkyyY
```

## 요청 승인 또는 무시하기

항목이 제공하는 옵션 중 하나를 선택해 응답합니다.

```console
$ sbx policy approval respond network:cWtN-4xUrNjxh4ouezcstgjrky6Rg57QfeRe3WEkyyY --option allow
```

`allow`를 선택하면 해당 대상에 대한 접근이 허용됩니다. `dismiss`를 선택하면 차단된 상태로 유지되며, 다음에 샌드박스가 그 대상에 접속하려고 할 때 다시 승인을 요청합니다.

승인을 유발한 요청은 응답을 기다리지 않습니다. 그 요청은 거부되며, 대상을 승인하면 이후 요청에 영향을 줍니다. 실패한 요청을 재시도하는 에이전트는 다음 시도에서 새 접근 권한을 사용합니다. 다른 도구의 경우 작업을 다시 실행하세요.

승인하면 샌드박스가 실제로 요청한 대상을 허용하는 규칙이 기록되며, 이 규칙은 요청한 샌드박스로 한정됩니다.

- 규칙은 패턴이 아니라 하나의 대상에 적용됩니다. `*.example.com`을 승인 조건으로 허용하는 정책은 `api.example.com`과 `cdn.example.com`에 대해 각각 따로 묻습니다.
- 대상에는 포트가 포함되므로 `api.example.com:443`과 `api.example.com:8443`은 따로 승인됩니다.
- 다른 샌드박스가 같은 대상에 접속하면 다시 묻습니다.

정책의 [HTTP 규칙](../reference/network-rules.md#http-method-and-path)이 요청과 일치하면 승인은 대상 전체가 아니라 샌드박스가 요청한 메서드와 정확한 경로에 적용됩니다. 같은 호스트의 `GET /v1/data`와 `POST /v1/data`는 따로 승인됩니다. 퍼센트 인코딩이 포함된 경로처럼 메서드나 경로를 규칙으로 기록할 수 없는 요청은 응답할 항목 없이 차단됩니다.

## 승인된 대상 검토 및 제거하기

승인된 대상은 규칙을 제거할 때까지 계속 허용됩니다. 목록을 표시합니다.

```console
$ sbx policy ls --wide --created-via approval
```

다른 로컬 규칙과 같은 방식으로 규칙 ID를 사용해 제거합니다.

```console
$ sbx policy rm network --sandbox my-sandbox --id <RULE_ID>
```

자세한 내용은 [규칙 제거하기](network-rules.md#remove-a-rule)를 참고하세요.

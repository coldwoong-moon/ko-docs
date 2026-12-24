<!-- 원문: https://redis.io/docs/latest/develop/tools/redis-for-vscode/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis for VS Code

Visual Studio Code에서 Redis에 연결합니다.

Redis for VS Code는 Microsoft Visual Studio Code 안에서 Redis 데이터베이스에 연결할 수 있게 해 주는 확장입니다. 데이터베이스에 연결한 후 키를 보고, 추가하고, 수정하고, 삭제할 수 있으며, Redis Insight와 비슷한 UI와 내장 CLI 인터페이스를 사용하여 Redis 데이터베이스와 상호 작용할 수 있습니다. 다음 데이터 타입을 지원합니다.

- [해시](../../data-types/hashes.md)
- [리스트](../../data-types/lists.md)
- [집합](../../data-types/sets.md)
- [정렬된 집합](../../data-types/sorted-sets.md)
- [문자열](../../data-types/strings/index.md)
- [JSON](../../data-types/json/index.md)

## Redis for VS Code 확장 설치하기

VS Code를 열고 **Extensions** 메뉴 버튼을 클릭합니다. **Search Extensions in Marketplace** 필드에 "Redis for VS Code"를 입력하고 `enter` 또는 `return` 키를 누릅니다. 둘 이상의 옵션이 표시될 수 있으므로 Redis가 게시한 확장을 클릭해야 합니다. 올바른 확장은 아래와 같습니다. **Install**을 클릭하여 확장을 설치합니다.

![Marketplace 검색 상자에 Redis for VS Code를 입력한 VS Code 확장 보기](../../../../../redis/img/dev_connect_vscode_vscode-install1.png.webp)

설치한 후 **Auto Update** 버튼을 선택하면 VS Code가 이후 버전의 확장을 자동으로 설치합니다.

![Auto Update 옵션이 있는 Redis for VS Code 확장 페이지](../../../../../redis/img/dev_connect_vscode_vscode-install2.png.webp)

확장을 설치한 후 VS Code 메뉴는 다음과 비슷한 모습이 됩니다.

![Redis for VS Code를 여는 Redis 아이콘이 있는 VS Code 작업 표시줄](../../../../../redis/img/dev_connect_vscode_vscode-menu.png)

## Redis 데이터베이스에 연결하기 {#connect-db}

VS Code 메뉴에서 Redis 마크(필기체 **R**)를 클릭하여 Redis 데이터베이스를 VS Code에 연결하기 시작합니다. 현재 접근할 수 있는 Redis 데이터베이스가 없다면 Redis Cloud를 사용해 보세요. [무료입니다](https://redis.io/try-free/).

![Connect database 버튼이 있는, 연결하기 전의 Redis for VS Code 패널](../../../../../redis/img/dev_connect_vscode_vscode-initial.png.webp)

**+ Connect database** 버튼을 클릭합니다. 기본 창에 대화 상자가 표시됩니다. 아래 이미지에서는 각 연결에서 사용할 수 있는 세부 정보를 보여 주기 위해 모든 옵션이 선택되어 있습니다. 이러한 연결 세부 정보는 [`redis-cli`](../cli.md)에서 접근할 수 있는 것과 비슷합니다.

!!! note "참고"

    Redis for VS Code의 첫 번째 릴리스에서는 논리 데이터베이스를 선택한 후 변경할 방법이 없습니다. 다른 논리 데이터베이스에 연결해야 하면 별도의 데이터베이스 연결을 추가해야 합니다.

![호스트, 포트, 선택적 자격 증명이 있는 Redis for VS Code의 Add Redis database 양식](../../../../../redis/img/dev_connect_vscode_vscode-add-menu.png.webp)

필요한 필드를 채운 후 **Add Redis database** 버튼을 클릭합니다. 보통 탐색기 보기가 표시되는 왼쪽 창에 데이터베이스 연결이 표시됩니다.

![새로 추가한 데이터베이스와 도구를 보여 주는 Redis for VS Code 연결 목록](../../../../../redis/img/dev_connect_vscode_vscode-cnx-view.png.webp)

!!! note "참고"

    OSS 클러스터 데이터베이스를 제외하고, 기본 사용자 이름을 사용하며 비밀번호가 없는 로컬 데이터베이스는 데이터베이스 연결 목록에 자동으로 추가됩니다.

### 연결 도구

열린 연결마다 여러 도구가 표시됩니다.

![Redis for VS Code에서 열린 연결 옆에 표시되는 연결 도구 모음](../../../../../redis/img/dev_connect_vscode_vscode-cnx-tools.png)

왼쪽부터 다음과 같습니다.

- 연결 새로 고침. 연결된 Redis 데이터베이스에서 새 데이터를 가져옵니다.
- 연결 편집. 위의 [Redis 데이터베이스에 연결하기](#connect-db)에서 설명한 것과 비슷한 대화 상자를 표시합니다.
- 연결 삭제.
- CLI 열기. 자세한 내용은 아래의 [CLI 도구](#cli)를 참고하세요.
- 오름차순 또는 내림차순으로 키 정렬.
- 키 이름이나 패턴, 키 타입으로 키 필터링.
- 해시, 리스트, 집합, 정렬된 집합, 문자열, JSON 등 타입별로 새 키 추가.

## 키 보기

데이터베이스에 키가 없을 때(왼쪽 이미지)와 키가 있을 때(오른쪽 이미지) 표시되는 내용은 다음과 같습니다.

![왼쪽은 비어 있고 오른쪽은 키를 나열하는 Redis for VS Code 키 보기](../../../../../redis/img/dev_connect_vscode_vscode-key-view-w-wo-keys.png.webp)

Redis for VS Code는 사용할 수 있는 한 가지 설정인 **Delimiter to separate namespaces**를 기준으로 키를 자동으로 그룹화합니다. 이 설정은 왼쪽 창의 오른쪽 위에 있는 톱니바퀴 아이콘을 클릭하여 볼 수 있습니다. 변경하려면 현재 값을 클릭하세요. 기본 설정은 콜론(`:`) 문자입니다.

![Delimiter to separate namespaces 필드가 강조 표시된 Redis for VS Code 설정 페이지](../../../../../redis/img/dev_connect_vscode_vscode-settings.png.webp)

키를 클릭하면 내용이 표시됩니다.

![선택한 키의 내용이 기본 창에 표시된 Redis for VS Code 키 보기](../../../../../redis/img/dev_connect_vscode_vscode-key-view.png.webp)

### 키 편집 도구

키 데이터를 편집하는 데 사용할 수 있는 여러 편집 도구가 있습니다. 데이터 타입마다 고유한 편집 기능이 있습니다. 다음 예제는 JSON 데이터를 편집하는 모습을 보여 줍니다. 키의 변경 사항은 서버에 즉시 기록됩니다.

- **이름 변경**. 키 이름 필드를 클릭하여 이름을 변경합니다.

![키 이름을 변경할 수 있도록 키 이름 필드가 강조 표시된 키 편집기](../../../../../redis/img/dev_connect_vscode_vscode-edit-name.png.webp)

- **TTL(time-to-live) 설정**. **TTL** 필드를 클릭하여 기간을 초 단위로 설정합니다.

![TTL을 초 단위로 설정할 수 있도록 TTL 필드가 강조 표시된 키 편집기](../../../../../redis/img/dev_connect_vscode_vscode-edit-ttl.png.webp)

- **삭제**. 휴지통 아이콘을 클릭하여 키 전체(빨간색 강조)나 키의 일부(노란색 강조)를 삭제합니다.

![키 전체나 일부를 삭제하는 휴지통 아이콘이 강조 표시된 키 편집기](../../../../../redis/img/dev_connect_vscode_vscode-edit-del.png.webp)

- **키에 추가**. 닫는 대괄호 옆의 `+` 버튼(위에서 녹색으로 강조 표시됨)을 클릭하여 키에 새 구성 요소를 추가합니다.

![키에 새 구성 요소를 추가하는 더하기 버튼이 강조 표시된 키 편집기](../../../../../redis/img/dev_connect_vscode_vscode-edit-add.png.webp)

- **새로 고침**. 새로 고침 아이콘(원형 화살표)을 클릭하여 서버에서 새 데이터를 가져옵니다. 아래 예제에서는 새로 고침을 클릭했고(왼쪽 이미지), 이제 키에 다른 Redis 클라이언트가 추가한 "test"라는 새 필드가 있습니다(오른쪽 이미지).

![새로 고침을 클릭하기 전과 후의 키 편집기. 업데이트된 값을 서버에서 로드함](../../../../../redis/img/dev_connect_vscode_vscode-recycle-before-after.png.webp)

문자열, 해시, 리스트, 집합, 정렬된 집합에 대해 확장은 다양한 값 포매터를 지원합니다(아래 이미지에서 빨간색으로 강조 표시됨). 다음과 같습니다.

- Unicode
- ASCII
- Binary(blob)
- HEX
- JSON
- Msgpack
- Pickle
- Protobuf
- PHP serialized
- Java serialized
- 32비트 벡터
- 64비트 벡터

![값 포매터 메뉴와 해시 필드 TTL이 강조 표시된 키 편집기](../../../../../redis/img/dev_connect_vscode_vscode-edit-value-formatters.png.webp)

또한 해시 키의 경우 Redis Open Source 7.4에 추가된 새 기능인 필드별 TTL을 설정할 수 있습니다(위 이미지에서 노란색으로 강조 표시됨).

## CLI 도구 {#cli}

상자 안에 `>_` 아이콘이 있는 연결 도구는 기본 창 아래쪽의 **REDIS CLI** 탭에서 Redis CLI 창을 엽니다.

![연결된 데이터베이스의 명령 프롬프트가 있는, VS Code 아래쪽의 Redis CLI 탭](../../../../../redis/img/dev_connect_vscode_vscode-cli.png.webp)

CLI 인터페이스는 [`redis-cli`](../cli.md) 명령과 똑같이 작동합니다.

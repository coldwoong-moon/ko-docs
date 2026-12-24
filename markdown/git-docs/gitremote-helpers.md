<!-- 원문: https://git-scm.com/docs/gitremote-helpers | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# gitremote-helpers(7)

## 이름

gitremote-helpers - 원격 저장소와 상호작용하는 헬퍼 프로그램

## 개요

```text
git remote-<transport> <repository> [<URL>]
```

## 설명

원격 헬퍼 프로그램은 보통 최종 사용자가 직접 사용하지 않으며, Git이 기본적으로 지원하지 않는 원격 저장소와 상호작용해야 할 때 Git이 호출합니다. 각 헬퍼는 여기에 문서화된 기능의 일부를 구현합니다. Git은 원격 헬퍼를 사용하여 저장소와 상호작용해야 할 때 헬퍼를 독립 프로세스로 생성하고, 헬퍼의 표준 입력으로 명령을 보내고, 헬퍼의 표준 출력에서 결과를 기대합니다. 원격 헬퍼는 Git과 독립된 프로세스로 실행되므로, 새 헬퍼를 추가하기 위해 Git을 다시 링크할 필요도 없고 헬퍼를 Git 구현과 링크할 필요도 없습니다.

모든 헬퍼는 "capabilities" 명령을 지원해야 하며, Git은 이를 사용하여 헬퍼가 어떤 다른 명령을 받아들이는지 알아냅니다. 그 다른 명령들은 원격 참조를 검색하고 업데이트하고, 객체 데이터베이스와 원격 저장소 사이에서 객체를 전송하고, 로컬 객체 저장소를 업데이트하는 데 사용할 수 있습니다.

Git에는 *git-remote-http*, *git-remote-https*, *git-remote-ftp*, *git-remote-ftps*처럼 여러 전송 프로토콜을 처리하는 "curl" 계열 원격 헬퍼가 포함되어 있습니다. 이들은 *fetch*, *option*, *push* 기능을 구현합니다.

## 호출

원격 헬퍼 프로그램은 한 개 또는 (선택적으로) 두 개의 인수로 호출됩니다. 첫 번째 인수는 Git에서와 같이 원격 저장소를 지정하며, 구성된 원격 저장소의 이름이거나 URL입니다. 두 번째 인수는 URL을 지정하며, 보통 *&lt;transport&gt;://&lt;address&gt;* 형식이지만 임의의 문자열도 가능합니다. `GIT_DIR` 환경 변수는 원격 헬퍼를 위해 설정되며, 추가 데이터를 저장할 위치나 보조 Git 명령을 호출할 디렉터리를 결정하는 데 사용할 수 있습니다.

Git은 *&lt;transport&gt;://&lt;address&gt;* 형식의 URL을 만났을 때 `<transport>`가 기본적으로 처리할 수 없는 프로토콜이면, 전체 URL을 두 번째 인수로 하여 *git remote-&lt;transport&gt;*를 자동으로 호출합니다. 이런 URL을 명령줄에서 직접 만나면 첫 번째 인수는 두 번째 인수와 같고, 구성된 원격 저장소에서 만나면 첫 번째 인수는 그 원격 저장소의 이름입니다.

*&lt;transport&gt;::&lt;address&gt;* 형식의 URL은 `<address>`를 두 번째 인수로 하여 *git remote-&lt;transport&gt;*를 호출하도록 Git에 명시적으로 지시합니다. 이런 URL을 명령줄에서 직접 만나면 첫 번째 인수는 `<address>`이고, 구성된 원격 저장소에서 만나면 첫 번째 인수는 그 원격 저장소의 이름입니다.

또한 구성된 원격 저장소의 `remote.<name>.vcs`가 `<transport>`로 설정되어 있으면, Git은 `<name>`을 첫 번째 인수로 하여 *git remote-&lt;transport&gt;*를 명시적으로 호출합니다. `remote.<name>.url`이 설정되어 있으면 이것이 두 번째 인수가 되고, 그렇지 않으면 두 번째 인수는 생략됩니다.

## 입력 형식

Git은 원격 헬퍼의 표준 입력으로 명령 목록을 한 줄에 하나씩 보냅니다. 첫 번째 명령은 항상 *capabilities* 명령이며, 이에 응답하여 원격 헬퍼는 자신이 지원하는 기능의 목록(아래 참고)과 그 뒤의 빈 줄을 출력해야 합니다. capabilities 명령에 대한 응답에 따라 Git이 명령 스트림의 나머지에서 사용할 명령이 결정됩니다.

명령 스트림은 빈 줄로 끝납니다. 어떤 경우에는(관련 명령의 문서에 표시됨) 이 빈 줄 뒤에 다른 프로토콜(예: 팩 프로토콜)의 페이로드가 이어지고, 다른 경우에는 빈 줄이 입력의 끝을 나타냅니다.

### 기능

각 원격 헬퍼는 명령의 일부만 지원할 것으로 예상됩니다. 헬퍼가 지원하는 작업은 `capabilities` 명령(아래 [명령](#COMMANDS) 참고)에 대한 응답으로 Git에 선언됩니다.

다음에서는 정의된 모든 기능을 나열하고, 각 기능에 대해 그 기능을 가진 헬퍼가 제공해야 하는 명령을 나열합니다.

#### 푸시를 위한 기능

*connect*

:   git의 기본 팩 파일 프로토콜을 사용하여 통신하기 위해 *git receive-pack*(푸시용), *git upload-pack* 등에 연결을 시도할 수 있습니다. 이를 위해서는 양방향 전이중 연결이 필요합니다.

    지원하는 명령: *connect*.

*stateless-connect*

:   실험적 기능이며 내부용입니다. git의 와이어 프로토콜 버전 2를 사용하여 통신하기 위해 원격 서버에 연결을 시도할 수 있습니다. 자세한 내용은 stateless-connect 명령의 문서를 참고하세요.

    지원하는 명령: *stateless-connect*.

*push*

:   원격 참조를 검색하고, 로컬 커밋과 그에 이르는 기록을 새 원격 참조나 기존 원격 참조로 푸시할 수 있습니다.

    지원하는 명령: *list for-push*, *push*.

*export*

:   원격 참조를 검색하고, fast-import 스트림의 지정된 객체를 원격 참조로 푸시할 수 있습니다.

    지원하는 명령: *list for-push*, *export*.

헬퍼가 *connect*를 알리면 Git은 가능한 경우 이를 사용하고, 연결할 때 헬퍼가 요청하면 다른 기능으로 폴백합니다([명령](#COMMANDS) 아래의 *connect* 명령 참고). *push*와 *export* 중에서 선택할 때 Git은 *push*를 선호합니다. 다른 프런트엔드는 우선순위가 다를 수 있습니다.

*no-private-update*

:   *refspec* 기능을 사용할 때 git은 보통 푸시에 성공하면 비공개 참조를 업데이트합니다. 원격 헬퍼가 *no-private-update* 기능을 선언하면 이 업데이트가 비활성화됩니다.

#### 페치를 위한 기능

*connect*

:   Git의 기본 팩 파일 프로토콜을 사용하여 통신하기 위해 *git upload-pack*(페치용), *git receive-pack* 등에 연결을 시도할 수 있습니다. 이를 위해서는 양방향 전이중 연결이 필요합니다.

    지원하는 명령: *connect*.

*stateless-connect*

:   실험적 기능이며 내부용입니다. git의 와이어 프로토콜 버전 2를 사용하여 통신하기 위해 원격 서버에 연결을 시도할 수 있습니다. 자세한 내용은 stateless-connect 명령의 문서를 참고하세요.

    지원하는 명령: *stateless-connect*.

*fetch*

:   원격 참조를 검색하고, 거기서 도달 가능한 객체를 로컬 객체 저장소로 전송할 수 있습니다.

    지원하는 명령: *list*, *fetch*.

*import*

:   원격 참조를 검색하고, 거기서 도달 가능한 객체를 fast-import 형식의 스트림으로 출력할 수 있습니다.

    지원하는 명령: *list*, *import*.

*check-connectivity*

:   클론이 요청되었을 때 받은 팩이 자체 완결적이고 연결되어 있음을 보장할 수 있습니다.

*get*

:   *get* 명령을 사용하여 주어진 URI에서 파일을 다운로드할 수 있습니다.

헬퍼가 *connect*를 알리면 Git은 가능한 경우 이를 사용하고, 연결할 때 헬퍼가 요청하면 다른 기능으로 폴백합니다([명령](#COMMANDS) 아래의 *connect* 명령 참고). *fetch*와 *import* 중에서 선택할 때 Git은 *fetch*를 선호합니다. 다른 프런트엔드는 우선순위가 다를 수 있습니다.

#### 기타 기능

*option*

:   다른 명령의 수행 방식에 영향을 주는 `verbosity`(표준 오류에 얼마나 많은 출력을 쓸지)와 `depth`(얕은 클론의 경우 원하는 기록의 양) 같은 설정을 지정하는 데 사용합니다.

*refspec* &lt;refspec&gt;

:   *import*나 *export*를 구현하는 원격 헬퍼의 경우, 이 기능을 사용하면 refs/heads나 refs/remotes에 직접 쓰는 대신 참조를 비공개 네임스페이스로 제한할 수 있습니다. *import* 기능을 제공하는 모든 가져오기 도구는 이를 사용하는 것이 권장됩니다. *export*에는 필수입니다.

    `refspec refs/heads/*:refs/svn/origin/branches/*` 기능을 알리는 헬퍼는, `import refs/heads/topic`을 요청받으면 자신이 출력하는 스트림이 `refs/svn/origin/branches/topic` 참조를 업데이트한다고 말하는 것입니다.

    이 기능은 여러 번 알릴 수 있습니다. 적용 가능한 첫 번째 refspec이 우선합니다. 이 기능으로 알리는 refspec의 왼쪽은 list 명령이 보고하는 모든 참조를 포괄해야 합니다. *refspec* 기능을 알리지 않으면 암묵적으로 `refspec *:*`가 있는 것입니다.

    분산 버전 관리 시스템용 원격 헬퍼를 작성할 때는, 상호작용할 저장소의 로컬 사본을 유지하고 비공개 네임스페이스 참조가 이 로컬 저장소를 가리키게 하면서, refs/remotes 네임스페이스는 원격 저장소를 추적하는 데 사용하는 것이 좋습니다.

*bidi-import*

:   *import* 기능을 수정합니다. 원격 헬퍼는 fast-import 명령 *cat-blob*과 *ls*를 사용하여 fast-import의 메모리에 이미 있는 블롭과 트리에 관한 정보를 가져올 수 있습니다. 이를 위해서는 fast-import에서 원격 헬퍼로 가는 채널이 필요합니다. "import"에 더해 이 기능을 알리면, Git은 fast-import에서 원격 헬퍼의 표준 입력으로 가는 파이프를 설정합니다. 따라서 Git과 fast-import가 모두 원격 헬퍼의 표준 입력에 연결됩니다. Git은 원격 헬퍼에 여러 명령을 보낼 수 있으므로, *bidi-import*를 사용하는 헬퍼는 fast-import에 데이터를 보내기 전에 한 묶음의 모든 *import* 명령을 버퍼링해야 합니다. 이는 헬퍼의 표준 입력에서 명령과 fast-import 응답이 섞이는 것을 막기 위함입니다.

*export-marks* &lt;file&gt;

:   *export* 기능을 수정하여, 완료되면 내부 마크 테이블을 &lt;file&gt;에 덤프하도록 Git에 지시합니다. 자세한 내용은 [git-fast-export(1)](git-fast-export.md)의 `--export-marks=<file>`을 읽어 보세요.

*import-marks* &lt;file&gt;

:   *export* 기능을 수정하여, 입력을 처리하기 전에 &lt;file&gt;에 지정된 마크를 불러오도록 Git에 지시합니다. 자세한 내용은 [git-fast-export(1)](git-fast-export.md)의 `--import-marks=<file>`을 읽어 보세요.

*signed-tags*

:   *export* 기능을 수정하여, [git-fast-export(1)](git-fast-export.md)에 `--signed-tags=verbatim`을 전달하도록 Git에 지시합니다. 이 기능이 없으면 Git은 `--signed-tags=warn-strip`을 사용합니다.

*object-format*

:   헬퍼가 명시적 해시 알고리즘 확장을 사용하여 원격 쪽과 상호작용할 수 있음을 나타냅니다.

## 명령 {#COMMANDS}

명령은 호출하는 쪽이 헬퍼의 표준 입력으로 한 줄에 하나씩 제공합니다.

*capabilities*

:   헬퍼의 기능을 한 줄에 하나씩 나열하고 빈 줄로 끝냅니다. 각 기능 앞에는 *\**를 붙일 수 있으며, 이는 원격 헬퍼를 사용하는 Git 버전이 그 기능을 반드시 이해해야 함을 표시합니다. 알 수 없는 필수 기능은 치명적 오류입니다.

    이 명령의 지원은 필수입니다.

*list*

:   참조를 한 줄에 하나씩 "&lt;value&gt; &lt;name&gt; [&lt;attr&gt; …]" 형식으로 나열합니다. 값은 16진수 sha1 해시, 심볼릭 참조를 나타내는 "@&lt;dest&gt;", 키-값 쌍을 나타내는 ":&lt;keyword&gt; &lt;value&gt;", 또는 헬퍼가 참조의 값을 얻지 못했음을 나타내는 "?"일 수 있습니다. 이름 뒤에는 공백으로 구분한 어트리뷰트 목록이 오며, 인식하지 못하는 어트리뷰트는 무시됩니다. 목록은 빈 줄로 끝납니다.

    현재 정의된 어트리뷰트의 목록은 [참조 목록 어트리뷰트](#REF_LIST_ATTRIBUTES)를 참고하세요. 현재 정의된 키워드의 목록은 [참조 목록 키워드](#REF_LIST_KEYWORDS)를 참고하세요.

    헬퍼에 "fetch" 또는 "import" 기능이 있으면 지원됩니다.

*list for-push*

:   *list*와 비슷하지만, 호출하는 쪽이 결과 참조 목록을 푸시 명령을 준비하는 데 쓰려는 경우에만 사용됩니다. 푸시와 페치를 모두 지원하는 헬퍼는 이를 통해 *list*의 출력이 어떤 작업에 사용될지 구분하여 수행해야 하는 작업의 양을 줄일 수 있습니다.

    헬퍼에 "push" 또는 "export" 기능이 있으면 지원됩니다.

*option* &lt;name&gt; &lt;value&gt;

:   전송 헬퍼 옵션 &lt;name&gt;을 &lt;value&gt;로 설정합니다. *ok*(옵션이 성공적으로 설정됨), *unsupported*(옵션을 인식하지 못함), *error &lt;msg&gt;*(옵션 &lt;name&gt;은 지원되지만 &lt;value&gt;가 그 옵션에 유효하지 않음) 중 하나를 담은 한 줄을 출력합니다. 옵션은 다른 명령보다 먼저 설정해야 하며, 그 명령들의 동작에 영향을 줄 수 있습니다.

    현재 정의된 옵션의 목록은 OPTIONS를 참고하세요.

    헬퍼에 "option" 기능이 있으면 지원됩니다.

*fetch* &lt;sha1&gt; &lt;name&gt;

:   주어진 객체를 페치하여 필요한 객체를 데이터베이스에 씁니다. fetch 명령은 한 줄에 하나씩 묶음으로 전송되며 빈 줄로 끝납니다. 같은 묶음의 모든 fetch 명령이 완료되면 빈 줄 하나를 출력합니다. *list*의 출력에서 sha1과 함께 보고된 객체만 이 방식으로 페치할 수 있습니다.

    참조가 적절히 업데이트될 때까지 팩을 유지하는 `$GIT_DIR/objects/pack` 아래 파일의 전체 경로를 나타내는 *lock &lt;file&gt;* 줄을 선택적으로 출력할 수 있습니다. 경로는 `.keep`으로 끝나야 합니다. 이는 keep 구성 요소만 제공하여 &lt;pack,idx,keep&gt; 튜플을 지정하는 메커니즘입니다. 유지되는 팩은 페치가 완료될 때까지 그 객체가 참조되지 않을 수 있더라도 동시에 실행되는 재패킹으로 삭제되지 않습니다. `.keep` 파일은 페치가 끝날 때 삭제됩니다.

    *check-connectivity* 옵션이 요청되면, 클론이 자체 완결적이고 연결되어 있는 경우 헬퍼는 *connectivity-ok*를 출력해야 합니다.

    헬퍼에 "fetch" 기능이 있으면 지원됩니다.

*push* +&lt;src&gt;:&lt;dst&gt;

:   주어진 로컬 &lt;src&gt; 커밋이나 브랜치를 &lt;dst&gt;가 나타내는 원격 브랜치로 푸시합니다. 하나 이상의 *push* 명령으로 이루어진 묶음 시퀀스는 빈 줄로 끝납니다(푸시할 참조가 하나뿐이면 단일 *push* 명령 뒤에 빈 줄이 옴). 예를 들어 다음은 *push*의 묶음 두 개로, 첫 번째는 로컬 참조 *master*를 원격 참조 *master*로, 로컬 `HEAD`를 원격 *branch*로 푸시하도록 원격 헬퍼에 요청하고, 두 번째는 참조 *foo*를 참조 *bar*로 푸시하도록 요청합니다(*+*로 강제 업데이트를 요청함).

    ```text
    push refs/heads/master:refs/heads/master
    push HEAD:refs/heads/branch
    \n
    push +refs/heads/foo:refs/heads/bar
    \n
    ```

    마지막 *push* 명령 뒤, 묶음을 끝내는 빈 줄 앞에 0개 이상의 프로토콜 옵션을 넣을 수 있습니다.

    푸시가 완료되면 푸시된 각 참조의 성공이나 실패를 나타내기 위해 하나 이상의 *ok &lt;dst&gt;* 또는 *error &lt;dst&gt; &lt;why&gt;?* 줄을 출력합니다. 상태 보고 출력은 빈 줄로 끝납니다. 옵션 필드 &lt;why&gt;에 LF가 들어 있으면 C 스타일 문자열로 인용할 수 있습니다.

    헬퍼에 "push" 기능이 있으면 지원됩니다.

*import* &lt;name&gt;

:   지정한 참조의 현재 값을 가져오는 fast-import 스트림을 생성합니다. 기록을 효율적으로 구성하기 위해 필요에 따라 다른 참조도 추가로 가져올 수 있습니다. 스크립트는 헬퍼별 비공개 네임스페이스에 씁니다. 지정한 참조의 값은 "refspec" 기능의 refspec을 참조 이름에 적용하여 얻은 이 네임스페이스 안의 위치에 써야 합니다.

    외부 버전 관리 시스템과의 상호 운용에 특히 유용합니다.

    *push*와 마찬가지로, 하나 이상의 *import*로 이루어진 묶음 시퀀스는 빈 줄로 끝납니다. 각 *import* 묶음에 대해 원격 헬퍼는 *done* 명령으로 끝나는 fast-import 스트림을 생성해야 합니다.

    *bidi-import* 기능을 사용하는 경우, 헬퍼의 표준 입력에서 명령과 fast-import 응답이 섞이는 것을 막기 위해 fast-import에 데이터를 보내기 시작하기 전에 전체 묶음 시퀀스를 버퍼링해야 합니다.

    헬퍼에 "import" 기능이 있으면 지원됩니다.

*export*

:   이후의 모든 입력이 원격 저장소로 푸시해야 하는 객체를 담은 (*git fast-export*가 생성한) fast-import 스트림의 일부임을 원격 헬퍼에 알립니다.

    외부 버전 관리 시스템과의 상호 운용에 특히 유용합니다.

    *export-marks*와 *import-marks* 기능이 지정되어 있으면 이 명령에 영향을 줍니다. 이 기능들은 *git fast-export*에 전달되며, 그러면 *git fast-export*가 로컬 객체에 대한 마크 테이블을 불러오거나 저장합니다. 이를 사용하여 증분 작업을 구현할 수 있습니다.

    헬퍼에 "export" 기능이 있으면 지원됩니다.

*connect* &lt;service&gt;

:   주어진 서비스에 연결합니다. 헬퍼의 표준 입력과 표준 출력이 원격 쪽의 지정된 서비스에 연결됩니다(서비스 이름에는 git 접두사가 포함되므로, 예를 들어 페치는 *git-upload-pack*을 서비스로 사용함). 이 명령에 대한 유효한 응답은 빈 줄(연결이 설정됨), *fallback*(스마트 전송을 지원하지 않으므로 덤 전송으로 폴백), 그리고 오류 메시지를 출력하고 그냥 종료하는 것(연결할 수 없으므로 폴백도 시도하지 말 것)입니다. 긍정 (빈) 응답을 끝내는 줄 바꿈 뒤에 서비스의 출력이 시작됩니다. 연결이 끝나면 원격 헬퍼는 종료됩니다.

    헬퍼에 "connect" 기능이 있으면 지원됩니다.

*stateless-connect* &lt;service&gt;

:   실험적 기능이며 내부용입니다. git의 와이어 프로토콜 버전 2를 사용하여 통신하기 위해 주어진 원격 서비스에 연결합니다. 이 명령에 대한 유효한 응답은 빈 줄(연결이 설정됨), *fallback*(스마트 전송을 지원하지 않으므로 덤 전송으로 폴백), 그리고 오류 메시지를 출력하고 그냥 종료하는 것(연결할 수 없으므로 폴백도 시도하지 말 것)입니다. 긍정 (빈) 응답을 끝내는 줄 바꿈 뒤에 서비스의 출력이 시작됩니다. 메시지(요청과 응답 모두)는 0개 이상의 PKT-LINE으로 이루어지고 플러시 패킷으로 끝나야 합니다. 응답 메시지에는 플러시 패킷 뒤에 응답의 끝을 나타내는 응답 끝 패킷이 옵니다. 클라이언트는 서버가 요청-응답 쌍 사이에 어떤 상태를 저장할 것으로 기대해서는 안 됩니다. 연결이 끝나면 원격 헬퍼는 종료됩니다.

    헬퍼에 "stateless-connect" 기능이 있으면 지원됩니다.

*get* &lt;uri&gt; &lt;path&gt;

:   주어진 `<uri>`에서 주어진 `<path>`로 파일을 다운로드합니다. `<path>.temp`가 있으면 Git은 `.temp` 파일이 이전 시도에서 일부만 다운로드된 것이라고 가정하고 그 위치부터 다운로드를 재개합니다.

치명적 오류가 발생하면 프로그램은 오류 메시지를 표준 오류에 쓰고 종료합니다. 자식이 현재 명령에 대한 유효한 응답을 완료하지 않고 연결을 닫으면, 호출하는 쪽은 적절한 오류 메시지가 출력되었다고 예상해야 합니다.

헬퍼가 보고한 기능에 따라 추가 명령이 지원될 수 있습니다.

## 참조 목록 어트리뷰트 {#REF_LIST_ATTRIBUTES}

*list* 명령은 각 참조 뒤에 어트리뷰트 목록이 올 수 있는 참조 목록을 생성합니다. 다음 참조 목록 어트리뷰트가 정의되어 있습니다.

*unchanged*

:   이 참조는 마지막 가져오기나 페치 이후 변경되지 않았습니다. 다만 헬퍼가 그로 인해 어떤 값이 만들어졌는지 반드시 알아낼 수 있는 것은 아닙니다.

## 참조 목록 키워드 {#REF_LIST_KEYWORDS}

*list* 명령은 키-값 쌍의 목록을 생성할 수 있습니다. 다음 키가 정의되어 있습니다.

*object-format*

:   참조가 주어진 해시 알고리즘을 사용합니다. 이 키워드는 서버와 클라이언트가 모두 object-format 확장을 지원하는 경우에만 사용됩니다.

## 옵션

다음 옵션이 정의되어 있으며, 원격 헬퍼에 *option* 기능이 있으면 (적절한 상황에서) Git이 설정합니다.

*option verbosity* &lt;n&gt;

:   헬퍼가 표시하는 메시지의 상세 수준을 변경합니다. &lt;n&gt;의 값 0은 프로세스가 조용히 동작하고 헬퍼가 오류 출력만 생성함을 뜻합니다. 1은 기본 상세 수준이며, 더 높은 &lt;n&gt; 값은 명령줄에 전달된 -v 플래그의 개수에 해당합니다.

*option progress* {*true*|*false*}

:   명령을 실행하는 동안 전송 헬퍼가 표시하는 진행 상황 메시지를 활성화(또는 비활성화)합니다.

*option depth* &lt;depth&gt;

:   얕은 저장소의 기록을 더 깊게 합니다.

*option deepen-since* &lt;timestamp&gt;

:   시각을 기준으로 얕은 저장소의 기록을 더 깊게 합니다.

*option deepen-not* &lt;ref&gt;

:   ref를 제외하고 얕은 저장소의 기록을 더 깊게 합니다. 여러 옵션은 누적됩니다.

*option deepen-relative* {*true*|*false*}

:   현재 경계를 기준으로 얕은 저장소의 기록을 더 깊게 합니다. "option depth"와 함께 사용할 때만 유효합니다.

*option followtags* {*true*|*false*}

:   활성화하면, 태그가 가리키는 객체가 fetch 명령 중에 전송된 경우 헬퍼는 주석이 달린 태그 객체를 자동으로 페치해야 합니다. 헬퍼가 태그를 페치하지 않으면 보통 그 태그를 특정하여 요청하기 위해 두 번째 fetch 명령이 전송됩니다. 일부 헬퍼는 이 옵션을 사용하여 두 번째 네트워크 연결을 피할 수 있습니다.

*option dry-run* {*true*|*false*}

:   true이면 작업이 성공적으로 완료된 것처럼 동작하지만 실제로 저장소 데이터를 변경하지는 않습니다. 대부분의 헬퍼에서 이는 *push*(지원되는 경우)에만 적용됩니다.

*option servpath &lt;c-style-quoted-path&gt;*

:   다음 연결에 사용할 서비스 경로(--upload-pack, --receive-pack 등)를 설정합니다. 원격 헬퍼는 이 옵션을 지원할 수 있지만, 연결 요청이 발생하기 전에 이 옵션이 설정된다는 것에 의존해서는 안 됩니다.

*option check-connectivity* {*true*|*false*}

:   클론의 연결성을 확인하도록 헬퍼에 요청합니다.

*option force* {*true*|*false*}

:   강제 업데이트를 수행하도록 헬퍼에 요청합니다. 기본값은 *false*입니다.

*option cloning* {*true*|*false*}

:   클론 요청임(즉, 현재 저장소가 비어 있음이 보장됨)을 헬퍼에 알립니다.

*option update-shallow* {*true*|*false*}

:   새 참조에 필요한 경우 .git/shallow의 확장을 허용합니다.

*option pushcert* {*true*|*false*|*if-asked*}

:   푸시에 GPG 서명을 합니다.

*option push-option* &lt;string&gt;

:   &lt;string&gt;을 푸시 옵션으로 전송합니다. 푸시 옵션에는 LF나 NUL 문자가 들어 있으면 안 되므로 문자열은 인코딩되지 않습니다.

*option from-promisor* {*true*|*false*}

:   이 객체들이 프로미서에서 페치되고 있음을 나타냅니다.

*option no-dependents* {*true*|*false*}

:   원하는 객체만 페치하면 되고 그에 종속된 객체는 페치할 필요가 없음을 나타냅니다.

*option atomic* {*true*|*false*}

:   푸시할 때 단일 원자적 트랜잭션으로 참조를 업데이트하도록 원격 서버에 요청합니다. 성공하면 모든 참조가 업데이트되고, 그렇지 않으면 하나도 업데이트되지 않습니다. 원격 쪽이 이 기능을 지원하지 않으면 푸시는 실패합니다.

*option thin* {*true*|*false*}

:   푸시할 때 얇은 팩을 보내도록 헬퍼에 요청합니다([git-pack-objects(1)](git-pack-objects.md)의 `--thin` 참고).

*option object-format true*

:   호출하는 쪽이 원격 쪽에서 해시 알고리즘 정보를 돌려받기를 원함을 나타냅니다. 이 모드는 참조를 페치할 때 사용됩니다.

## 함께 보기

[git-remote(1)](git-remote.md)

[git-remote-ext(1)](git-remote-ext.md)

[git-remote-fd(1)](git-remote-fd.md)

[git-fast-import(1)](git-fast-import.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.

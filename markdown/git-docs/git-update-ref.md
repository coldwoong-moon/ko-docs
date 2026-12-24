<!-- 원문: https://git-scm.com/docs/git-update-ref | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-update-ref(1)

## 이름

git-update-ref - 참조에 저장된 객체 이름을 안전하게 갱신하기

## 개요

```text
git update-ref [-m <reason>] [--no-deref] -d <ref> [<old-oid>]
git update-ref [-m <reason>] [--no-deref] [--create-reflog] <ref> <new-oid> [<old-oid>]
git update-ref [-m <reason>] [--no-deref] --stdin [-z] [--batch-updates]
```

## 설명

인수를 두 개 지정하면, 필요에 따라 심볼릭 참조를 역참조하면서 &lt;ref&gt;에 &lt;new-oid&gt;를 저장합니다. 예를 들어 `git update-ref HEAD <new-oid>`는 현재 브랜치 헤드를 새 객체로 갱신합니다.

인수를 세 개 지정하면, &lt;ref&gt;의 현재 값이 &lt;old-oid&gt;와 일치하는지 검증한 후, 필요에 따라 심볼릭 참조를 역참조하면서 &lt;ref&gt;에 &lt;new-oid&gt;를 저장합니다. 예를 들어 `git update-ref refs/heads/master <new-oid> <old-oid>`는 현재 값이 &lt;old-oid&gt;인 경우에만 master 브랜치 헤드를 &lt;new-oid&gt;로 갱신합니다. 생성하려는 참조가 존재하지 않는지 확인하려면 &lt;old-oid&gt;로 40개의 "0" 또는 빈 문자열을 지정할 수 있습니다.

마지막 인수들은 객체 이름입니다. 옵션 없는 이 명령은 다른 참조를 가리키도록 심볼릭 참조를 갱신하는 것을 지원하지 않습니다([git-symbolic-ref(1)](git-symbolic-ref.md) 참고). 그러나 `git update-ref --stdin`에는 `symref-*` 명령이 있으므로 일반 참조와 심볼릭 참조를 같은 트랜잭션에서 커밋할 수 있습니다.

--no-deref를 지정하면 심볼릭 포인터를 따라간 결과가 아니라 &lt;ref&gt; 자체를 덮어씁니다.

`-d`를 사용하면, 지정된 이름의 &lt;ref&gt;에 여전히 &lt;old-oid&gt;가 들어 있는지 검증한 후 삭제합니다.

`--stdin`을 사용하면, update-ref는 표준 입력에서 지시를 읽어 모든 수정을 함께 수행합니다. 다음 형식의 명령을 지정합니다.

```text
update SP <ref> SP <new-oid> [SP <old-oid>] LF
create SP <ref> SP <new-oid> LF
delete SP <ref> [SP <old-oid>] LF
verify SP <ref> [SP <old-oid>] LF
symref-update SP <ref> SP <new-target> [SP (ref SP <old-target> | oid SP <old-oid>)] LF
symref-create SP <ref> SP <new-target> LF
symref-delete SP <ref> [SP <old-target>] LF
symref-verify SP <ref> [SP <old-target>] LF
option SP <opt> LF
start LF
prepare LF
commit LF
abort LF
```

`--create-reflog`를 사용하면, 보통이라면 reflog가 생성되지 않을 경우에도 update-ref가 각 참조에 대해 reflog를 생성합니다.

`--batch-updates`를 사용하면, update-ref는 갱신을 일괄로 실행하되 유효하지 않거나 잘못된 사용자 입력으로 인해 개별 갱신이 실패하는 것을 허용하고, 성공한 갱신만 적용합니다. 그러나 I/O 실패나 메모리 문제와 같은 시스템 관련 오류가 발생하면 일괄 처리된 모든 갱신이 전부 실패합니다. 실패한 갱신은 다음 형식으로 보고됩니다.

```text
rejected SP (<old-oid> | <old-target>) SP (<new-oid> | <new-target>) SP <rejection-reason> LF
```

공백이 포함된 필드는 C 소스 코드의 문자열처럼 따옴표 처리합니다. 즉, 큰따옴표로 둘러싸고 백슬래시 이스케이프를 사용합니다. 0 값을 지정하려면 40개의 "0" 문자 또는 빈 문자열을 사용합니다. 값이 없음을 지정하려면 값과 그 앞의 SP를 완전히 생략합니다.

또는 `-z`를 사용하여 따옴표 처리 없이 NUL로 종료되는 형식으로 지정합니다.

```text
update SP <ref> NUL <new-oid> NUL [<old-oid>] NUL
create SP <ref> NUL <new-oid> NUL
delete SP <ref> NUL [<old-oid>] NUL
verify SP <ref> NUL [<old-oid>] NUL
symref-update SP <ref> NUL <new-target> [NUL (ref NUL <old-target> | oid NUL <old-oid>)] NUL
symref-create SP <ref> NUL <new-target> NUL
symref-delete SP <ref> [NUL <old-target>] NUL
symref-verify SP <ref> [NUL <old-target>] NUL
option SP <opt> NUL
start NUL
prepare NUL
commit NUL
abort NUL
```

이 형식에서 0 값을 지정하려면 40개의 "0"을 사용하고, 값이 없음을 지정하려면 빈 문자열을 사용합니다.

두 형식 모두에서 값은 Git이 객체 이름으로 인식하는 어떤 형태로든 지정할 수 있습니다. 다른 형식의 명령이나 반복된 &lt;ref&gt;는 오류를 발생시킵니다. 명령의 의미는 다음과 같습니다.

update

:   &lt;old-oid&gt;가 지정된 경우 이를 검증한 후 &lt;ref&gt;를 &lt;new-oid&gt;로 설정합니다. 갱신 후 참조가 존재하지 않도록 하려면 &lt;new-oid&gt;를 0으로 지정하고, 갱신 전에 참조가 존재하지 않는지 확인하려면 &lt;old-oid&gt;를 0으로 지정합니다.

create

:   &lt;ref&gt;가 존재하지 않는지 검증한 후 &lt;new-oid&gt;로 생성합니다. 주어진 &lt;new-oid&gt;는 0일 수 없습니다.

delete

:   &lt;old-oid&gt;가 지정된 경우 &lt;ref&gt;가 그 값으로 존재하는지 검증한 후 삭제합니다. 지정하는 경우 &lt;old-oid&gt;는 0일 수 없습니다.

symref-update

:   &lt;old-target&gt; 또는 &lt;old-oid&gt;가 지정된 경우 이를 검증한 후 &lt;ref&gt;를 &lt;new-target&gt;으로 설정합니다. 갱신 전에 참조가 존재하지 않는지 확인하려면 &lt;old-oid&gt;를 0으로 지정합니다.

verify

:   &lt;ref&gt;를 &lt;old-oid&gt;와 비교하여 검증하지만 변경하지는 않습니다. &lt;old-oid&gt;가 0이거나 없으면 참조가 존재하지 않아야 합니다.

symref-create

:   심볼릭 참조 &lt;ref&gt;가 존재하지 않는지 검증한 후 &lt;new-target&gt;으로 생성합니다.

symref-delete

:   &lt;old-target&gt;이 지정된 경우 &lt;ref&gt;가 그 값으로 존재하는지 검증한 후 삭제합니다.

symref-verify

:   심볼릭 &lt;ref&gt;를 &lt;old-target&gt;과 비교하여 검증하지만 변경하지는 않습니다. &lt;old-target&gt;이 없으면 참조가 존재하지 않아야 합니다. `no-deref` 모드에서만 사용할 수 있습니다.

option

:   &lt;ref&gt;를 지정하는 다음 명령의 동작을 수정합니다. 유효한 옵션은 심볼릭 참조를 역참조하지 않게 하는 `no-deref`뿐입니다.

start

:   트랜잭션을 시작합니다. 트랜잭션이 아닌 세션과 달리, 트랜잭션은 명시적인 커밋 없이 세션이 끝나면 자동으로 중단됩니다. 현재 트랜잭션이 이미 커밋되었거나 중단된 경우 이 명령으로 새로운 빈 트랜잭션을 생성할 수 있습니다.

prepare

:   트랜잭션을 커밋할 준비를 합니다. 대기 중인 모든 참조 갱신에 대해 잠금 파일을 생성합니다. 참조 하나라도 잠글 수 없으면 트랜잭션이 중단됩니다.

commit

:   트랜잭션에 대기 중인 모든 참조 갱신을 커밋하고 트랜잭션을 종료합니다.

abort

:   트랜잭션을 중단하고, 트랜잭션이 준비된 상태이면 모든 잠금을 해제합니다.

모든 &lt;ref&gt;를 일치하는 &lt;old-oid&gt;로 동시에 잠글 수 있으면 모든 수정이 수행됩니다. 그렇지 않으면 아무 수정도 수행되지 않습니다. 각 개별 &lt;ref&gt;는 원자적으로 갱신되거나 삭제되지만, 동시에 읽는 쪽에서는 여전히 수정 사항의 일부만 보일 수 있습니다.

## 갱신 로그 기록

구성 매개변수 "core.logAllRefUpdates"가 true이고 참조가 HEAD이거나 "refs/heads/", "refs/remotes/", "refs/notes/" 아래의 것이거나, "$GIT_DIR/logs/&lt;ref&gt;" 파일이 존재하면, `git update-ref`는 참조 값의 변경을 설명하는 줄을 로그 파일 "$GIT_DIR/logs/&lt;ref&gt;"에 덧붙입니다(로그 이름을 만들기 전에 모든 심볼릭 참조를 역참조함). 로그 줄의 형식은 다음과 같습니다.

```text
oldsha1 SP newsha1 SP committer LF
```

여기서 "oldsha1"은 이전에 &lt;ref&gt;에 저장된 40자의 16진수 값이고, "newsha1"은 &lt;new-oid&gt;의 40자 16진수 값이며, "committer"는 표준 Git 커미터 신원 형식으로 된 커미터의 이름, 이메일 주소, 날짜입니다.

선택적으로 -m을 사용하면 다음과 같습니다.

```text
oldsha1 SP newsha1 SP committer TAB message LF
```

여기서 모든 필드는 위에서 설명한 것과 같고, "message"는 -m 옵션에 제공된 값입니다.

현재 사용자가 새 로그 파일을 생성할 수 없거나, 기존 로그 파일에 덧붙일 수 없거나, 사용할 수 있는 커미터 정보가 없으면 (&lt;ref&gt;를 변경하지 않고) 갱신이 실패합니다.

## 참고

심볼릭 참조는 처음에 심볼릭 링크를 사용하여 구현되었습니다. 모든 파일 시스템이 심볼릭 링크를 지원하는 것은 아니므로 이는 이제 사용 중단되었습니다.

이 명령은 **실제** 심볼릭 링크가 "refs/"로 시작하는 경우에만 이를 따라갑니다. 그렇지 않으면 단순히 일반 파일로 읽고 갱신하려고 시도합니다(즉, 파일 시스템이 이를 따라가도록 허용하지만, 다른 곳을 가리키는 이러한 심볼릭 링크를 일반 파일 이름으로 덮어씁니다).

## 함께 보기

[git-symbolic-ref(1)](git-symbolic-ref.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.

<!-- 원문: https://docs.github.com/en/actions/concepts/security/script-injections | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 스크립트 인젝션

스크립트 인젝션 및 GitHub Actions 워크플로와 관련된 보안 위험을 이해합니다.

## 스크립트 인젝션의 위험 이해하기

워크플로, [사용자 지정 액션](../workflows-and-actions/custom-actions.md), [복합 액션](../../tutorials/create-actions/create-a-composite-action.md)을 만들 때는 코드가 공격자의 신뢰할 수 없는 입력을 실행할 가능성이 있는지 항상 고려해야 합니다. 공격자가 컨텍스트에 악성 명령과 스크립트를 추가하면 이런 일이 발생할 수 있습니다. 워크플로가 실행될 때 이러한 문자열이 코드로 해석되어 러너에서 실행될 수 있습니다.

공격자는 [`github` 컨텍스트](../../reference/workflows-and-actions/contexts.md#github-context)에 자신의 악성 콘텐츠를 추가할 수 있으므로, 이 컨텍스트는 신뢰할 수 없는 입력일 가능성이 있는 것으로 취급해야 합니다. 이러한 컨텍스트는 일반적으로 `body`, `default_branch`, `email`, `head_ref`, `label`, `message`, `name`, `page_name`, `ref`, `title`로 끝납니다. 예를 들어 `github.event.issue.title`이나 `github.event.pull_request.body`가 있습니다.

이러한 값이 워크플로, 액션, API 호출, 또는 실행 가능한 코드로 해석될 수 있는 다른 곳으로 직접 흘러 들어가지 않게 해야 합니다. 권한이 있는 다른 애플리케이션 코드에 적용하는 것과 같은 방어적 프로그래밍 자세를 취하면 GitHub Actions 사용의 보안을 강화할 수 있습니다. 공격자가 취할 수 있는 몇 가지 단계에 대한 정보는 [안전한 사용 레퍼런스](../../reference/security/secure-use.md)를 참고하세요.

또한 브랜치 이름이나 이메일 주소처럼 허용되는 내용이 상당히 유연한, 덜 명백한 신뢰할 수 없는 입력 경로도 있습니다. 예를 들어 `zzz";echo${IFS}"hello";#`은 유효한 브랜치 이름이며, 대상 리포지토리에 대한 공격 벡터가 될 수 있습니다.

다음 절에서는 스크립트 인젝션의 위험을 완화하는 방법을 설명합니다.

### 스크립트 인젝션 공격 예제

스크립트 인젝션 공격은 워크플로의 인라인 스크립트 안에서 직접 발생할 수 있습니다. 다음 예제에서 액션은 표현식을 사용해 풀 리퀘스트 제목의 유효성을 테스트하지만, 스크립트 인젝션의 위험도 함께 추가합니다.

```yaml
      - name: Check PR title
        run: |
          title="${{ github.event.pull_request.title }}"
          if [[ $title =~ ^octocat ]]; then
          echo "PR title starts with 'octocat'"
          exit 0
          else
          echo "PR title did not start with 'octocat'"
          exit 1
          fi
```

이 예제는 `run` 명령이 러너의 임시 셸 스크립트 안에서 실행되기 때문에 스크립트 인젝션에 취약합니다. 셸 스크립트가 실행되기 전에 `${{ }}` 안의 표현식이 평가되어 결과 값으로 치환되므로, 셸 명령 인젝션에 취약해질 수 있습니다.

이 워크플로에 명령을 주입하기 위해 공격자는 제목이 `a"; ls $GITHUB_WORKSPACE"`인 풀 리퀘스트를 만들 수 있습니다.

![편집 모드에 있는 풀 리퀘스트 제목의 스크린샷. 필드에 새 제목 a"; ls $GITHUB_WORKSPACE"가 입력되어 있습니다.](../../../../github-actions/img/help/actions/example-script-injection-pr-title.png.webp)

이 예제에서 `"` 문자는 `title="${{ github.event.pull_request.title }}"` 문을 중단시키는 데 사용되어, `ls` 명령이 러너에서 실행될 수 있게 합니다. 로그에서 `ls` 명령의 출력을 볼 수 있습니다.

```shell
Run title="a"; ls $GITHUB_WORKSPACE""
README.md
code.yml
example.js
```

러너를 안전하게 유지하는 모범 사례는 [안전한 사용 레퍼런스](../../reference/security/secure-use.md#good-practices-for-mitigating-script-injection-attacks)를 참고하세요.

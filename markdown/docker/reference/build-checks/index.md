<!-- 원문: https://docs.docker.com/reference/build-checks/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌드 검사

BuildKit은 Dockerfile과 빌드 모범 사례를 강제하기 위해 미리 정의된 규칙 집합을 기반으로 빌드 구성을 분석하는 기능을 내장하고 있습니다. 이러한 규칙을 지키면 오류를 피하고 Dockerfile의 가독성을 높이는 데 도움이 됩니다.

검사는 빌드 호출로 실행되지만, 빌드 출력을 생성하는 대신 빌드가 규칙을 위반하지 않는지 검증하는 일련의 검사를 수행합니다. 검사를 실행하려면 `--check` 플래그를 사용합니다.

```console
$ docker build --check .
```

빌드 검사 사용 방법을 자세히 알아보려면 [빌드 구성 검사하기](../../build/checks.md)를 참고하세요.

<table>
<thead>
<tr>
<th>이름</th>
<th>설명</th>
</tr>
</thead>
<tbody>
<tr>
<td><a href="stage-name-casing.md">StageNameCasing</a></td>
<td>단계 이름은 소문자여야 합니다</td>
</tr>
<tr>
<td><a href="from-as-casing.md">FromAsCasing</a></td>
<td>'as' 키워드는 'from' 키워드의 대소문자와 일치해야 합니다</td>
</tr>
<tr>
<td><a href="no-empty-continuation.md">NoEmptyContinuation</a></td>
<td>빈 연속 줄은 향후 릴리스에서 오류가 됩니다</td>
</tr>
<tr>
<td><a href="consistent-instruction-casing.md">ConsistentInstructionCasing</a></td>
<td>Dockerfile의 모든 명령은 같은 대소문자(대문자 또는 소문자)를 사용해야 합니다</td>
</tr>
<tr>
<td><a href="duplicate-stage-name.md">DuplicateStageName</a></td>
<td>단계 이름은 고유해야 합니다</td>
</tr>
<tr>
<td><a href="reserved-stage-name.md">ReservedStageName</a></td>
<td>예약어를 단계 이름으로 사용해서는 안 됩니다</td>
</tr>
<tr>
<td><a href="json-args-recommended.md">JSONArgsRecommended</a></td>
<td>OS 시그널과 관련된 의도하지 않은 동작을 막기 위해 ENTRYPOINT/CMD에는 JSON 인수를 권장합니다</td>
</tr>
<tr>
<td><a href="maintainer-deprecated.md">MaintainerDeprecated</a></td>
<td>MAINTAINER 지시어는 더 이상 사용되지 않습니다. 이미지 작성자를 정의하려면 대신 레이블을 사용하세요</td>
</tr>
<tr>
<td><a href="undefined-arg-in-from.md">UndefinedArgInFrom</a></td>
<td>FROM 명령은 선언된 ARG를 사용해야 합니다</td>
</tr>
<tr>
<td><a href="workdir-relative-path.md">WorkdirRelativePath</a></td>
<td>빌드 안에 절대 작업 디렉터리를 선언하지 않고 상대 작업 디렉터리를 사용하면 베이스 이미지가 변경될 때 예상치 못한 결과가 생길 수 있습니다</td>
</tr>
<tr>
<td><a href="undefined-var.md">UndefinedVar</a></td>
<td>변수는 사용하기 전에 정의해야 합니다</td>
</tr>
<tr>
<td><a href="multiple-instructions-disallowed.md">MultipleInstructionsDisallowed</a></td>
<td>같은 단계에서 같은 유형의 지시어를 여러 개 사용해서는 안 됩니다</td>
</tr>
<tr>
<td><a href="legacy-key-value-format.md">LegacyKeyValueFormat</a></td>
<td>공백 구분자를 사용하는 레거시 키/값 형식을 사용해서는 안 됩니다</td>
</tr>
<tr>
<td><a href="redundant-target-platform.md">RedundantTargetPlatform</a></td>
<td>FROM에서 플랫폼을 미리 정의된 $TARGETPLATFORM으로 설정하는 것은 기본 동작이므로 불필요합니다</td>
</tr>
<tr>
<td><a href="secrets-used-in-arg-or-env.md">SecretsUsedInArgOrEnv</a></td>
<td>ARG나 ENV 명령에 민감한 데이터를 사용해서는 안 됩니다</td>
</tr>
<tr>
<td><a href="invalid-default-arg-in-from.md">InvalidDefaultArgInFrom</a></td>
<td>전역 ARG의 기본값 때문에 베이스 이미지 이름이 비어 있거나 유효하지 않게 됩니다</td>
</tr>
<tr>
<td><a href="from-platform-flag-const-disallowed.md">FromPlatformFlagConstDisallowed</a></td>
<td>FROM --platform 플래그에 상수 값을 사용해서는 안 됩니다</td>
</tr>
<tr>
<td><a href="copy-ignored-file.md">CopyIgnoredFile</a></td>
<td>.dockerignore로 제외된 파일을 복사하려고 합니다</td>
</tr>
<tr>
<td><a href="invalid-definition-description.md">InvalidDefinitionDescription (실험적)</a></td>
<td>빌드 단계나 인수에 대한 주석은 <code># &lt;arg/stage name&gt; &lt;description&gt;</code> 형식을 따라야 합니다. 설명 주석으로 의도한 것이 아니라면 지시어와 주석 사이에 빈 줄이나 주석을 추가하세요.</td>
</tr>
<tr>
<td><a href="expose-proto-casing.md">ExposeProtoCasing</a></td>
<td>EXPOSE 지시어의 프로토콜은 소문자여야 합니다</td>
</tr>
<tr>
<td><a href="expose-invalid-format.md">ExposeInvalidFormat</a></td>
<td>EXPOSE 지시어에 IP 주소와 호스트-포트 매핑을 사용해서는 안 됩니다. 이는 향후 릴리스에서 오류가 됩니다</td>
</tr>
</tbody>
</table>

import groovy.json.JsonSlurper

plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.maven.publish)
}

// One version for the site and every package: the one in the package.json at the root of the repository.
val packageJson = providers.fileContents(rootProject.layout.projectDirectory.file("../../package.json")).asText
val liteVersion = packageJson.map { (JsonSlurper().parseText(it) as Map<*, *>)["version"] as String }.get()

android {
    namespace = "liteds.icons"
    compileSdk = 36

    defaultConfig {
        minSdk = 23
    }

    // LiteIcons.kt, written by `npm run native:build`.
    sourceSets["main"].kotlin.srcDir("src/generated/kotlin")

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    testOptions {
        unitTests.isIncludeAndroidResources = true
    }
}

kotlin {
    explicitApi()
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_11
    }
}

dependencies {
    api(libs.compose.foundation)

    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
    testImplementation(libs.compose.ui.test.junit4)
    debugImplementation(libs.compose.ui.test.manifest)
}

mavenPublishing {
    publishToMavenCentral()
    // Only the release workflow has the key; local and test builds stay unsigned.
    if (providers.gradleProperty("signingInMemoryKey").isPresent) signAllPublications()

    coordinates("io.github.rahmanhp", "liteds-icons", liteVersion)

    pom {
        name = "Lite Icons for Android"
        description = "1,253 free icons for Jetpack Compose in Stroke, Solid and Twotone, drawn on a 24px grid. Free with credit."
        url = "https://liteicons.vercel.app"
        inceptionYear = "2026"
        licenses {
            license {
                name = "Lite Icons License"
                url = "https://liteicons.vercel.app/license"
                distribution = "repo"
            }
        }
        developers {
            developer {
                id = "rahmanhp"
                name = "Rahman HP"
                url = "https://github.com/rahmanhp"
            }
        }
        scm {
            url = "https://github.com/rahmanhp/liteicons"
            connection = "scm:git:https://github.com/rahmanhp/liteicons.git"
            developerConnection = "scm:git:https://github.com/rahmanhp/liteicons.git"
        }
        issueManagement {
            system = "GitHub"
            url = "https://github.com/rahmanhp/liteicons/issues"
        }
    }
}

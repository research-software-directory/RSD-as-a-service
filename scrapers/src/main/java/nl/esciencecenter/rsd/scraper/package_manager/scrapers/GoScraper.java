// SPDX-FileCopyrightText: 2024 - 2026 Ewan Cahen (Netherlands eScience Center) <e.cahen@esciencecenter.nl>
// SPDX-FileCopyrightText: 2024 - 2026 Netherlands eScience Center
//
// SPDX-License-Identifier: Apache-2.0

package nl.esciencecenter.rsd.scraper.package_manager.scrapers;

import java.io.IOException;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import nl.esciencecenter.rsd.scraper.RsdResponseException;

public class GoScraper implements PackageManagerScraper {

	final String packageName;
	private static final Pattern goPattern = Pattern.compile("https://pkg\\.go\\.dev/(\\S+?)/?");

	public GoScraper(String url) {
		Objects.requireNonNull(url);

		Matcher goMatcher = goPattern.matcher(url);
		if (goMatcher.matches()) {
			this.packageName = goMatcher.group(1);
			return;
		}

		throw new RuntimeException("Invalid Go URL: " + url);
	}

	@Override
	public Long downloads() {
		throw new UnsupportedOperationException();
	}

	@Override
	public Integer reverseDependencies() throws IOException, InterruptedException, RsdResponseException {
		throw new UnsupportedOperationException();
	}
}

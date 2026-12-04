// SPDX-FileCopyrightText: 2023 - 2026 Ewan Cahen (Netherlands eScience Center) <e.cahen@esciencecenter.nl>
// SPDX-FileCopyrightText: 2023 - 2026 Netherlands eScience Center
//
// SPDX-License-Identifier: Apache-2.0

package nl.esciencecenter.rsd.scraper.package_manager.scrapers;

import java.io.IOException;
import nl.esciencecenter.rsd.scraper.RsdResponseException;

public interface PackageManagerScraper {
	Long downloads() throws IOException, InterruptedException, RsdResponseException;

	Integer reverseDependencies() throws IOException, InterruptedException, RsdResponseException;
}
